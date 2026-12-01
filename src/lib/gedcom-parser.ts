/**
 * GEDCOM Parser
 * Parses GEDCOM 5.5.x files and extracts persons, families, and events.
 * Pure functions only – safe to import from server and client code.
 */

export interface GedcomPerson {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  sex?: "M" | "F" | "U";
  birthDate?: string;
  birthPlace?: string;
  deathDate?: string;
  deathPlace?: string;
  /** True if the file contains any DEAT/BURI record (even without a date). */
  deceased?: boolean;
  familiesAsSpouse: string[]; // FAMS xrefs
  familiesAsChild: string[]; // FAMC xrefs
  note?: string;
  /** Set by the privacy filter: details of a (probably) living person are hidden. */
  isPrivate?: boolean;
}

export interface GedcomFamily {
  id: string;
  husbandId?: string;
  wifeId?: string;
  childIds: string[];
  marriageDate?: string;
  marriagePlace?: string;
}

export interface GedcomData {
  persons: Map<string, GedcomPerson>;
  families: Map<string, GedcomFamily>;
}

/** JSON-serialisable form of the parsed data (used for storage and caching). */
export interface GedcomDataset {
  persons: GedcomPerson[];
  families: GedcomFamily[];
}

export interface GedcomEvent {
  year: number;
  type: "birth" | "death" | "marriage";
  personId?: string;
  familyId?: string;
  description: string;
  date: string;
  place?: string;
}

/** Extract the (first) four-digit year from a GEDCOM date such as "ABT 1850". */
export function gedcomYear(raw?: string): number | null {
  const m = raw?.match(/\b(\d{4})\b/);
  return m ? parseInt(m[1], 10) : null;
}

/** Split a GEDCOM name ("Vorname /Nachname/") into first and last parts. */
function parseName(raw: string): { firstName: string; lastName: string } {
  if (!raw) return { firstName: "Unbekannt", lastName: "" };
  const surnameMatch = raw.match(/\/([^/]*)\//);
  const lastName = surnameMatch ? surnameMatch[1].trim() : "";
  const firstName = raw.replace(/\/[^/]*\//, "").replace(/\s+/g, " ").trim();
  return { firstName: firstName || "Unbekannt", lastName };
}

/**
 * Decode raw GEDCOM bytes. Most modern exports (Ancestry, MyHeritage, Gramps) are UTF-8;
 * older programs write ANSI/ANSEL. We try strict UTF-8 first and fall back to Windows-1252,
 * which covers German umlauts in practically all legacy files.
 */
export function decodeGedcom(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/** Main GEDCOM parser function. */
export function parseGedcom(content: string): GedcomData {
  const persons = new Map<string, GedcomPerson>();
  const families = new Map<string, GedcomFamily>();

  const lines = content.replace(/^﻿/, "").split(/\r\n|\r|\n/);

  let currentId: string | null = null;
  let currentType: "INDI" | "FAM" | null = null;
  let level1Tag: string | null = null;
  let seenName = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Match: level [@xref@] tag [value]
    const match = line.match(/^(\d+)\s+(?:(@[^@]+@)\s+)?(\w+)(?:\s(.*))?$/);
    if (!match) continue;

    const level = parseInt(match[1], 10);
    const xref = match[2]?.replace(/@/g, "");
    const tag = match[3];
    const value = match[4]?.trim() ?? "";

    if (level === 0) {
      currentId = xref ?? null;
      currentType = tag === "INDI" ? "INDI" : tag === "FAM" ? "FAM" : null;
      level1Tag = null;
      seenName = false;
      if (currentId && currentType === "INDI" && !persons.has(currentId)) {
        persons.set(currentId, {
          id: currentId,
          firstName: "Unbekannt",
          lastName: "",
          fullName: "Unbekannt",
          familiesAsSpouse: [],
          familiesAsChild: [],
        });
      } else if (currentId && currentType === "FAM" && !families.has(currentId)) {
        families.set(currentId, { id: currentId, childIds: [] });
      }
      continue;
    }

    if (!currentId || !currentType) continue;

    if (currentType === "INDI") {
      const person = persons.get(currentId)!;

      if (level === 1) {
        level1Tag = tag;
        switch (tag) {
          case "NAME": {
            // Only the first NAME record is the primary name; later ones are aliases.
            if (seenName) break;
            seenName = true;
            const { firstName, lastName } = parseName(value);
            person.firstName = firstName;
            person.lastName = lastName;
            person.fullName = `${firstName} ${lastName}`.trim();
            break;
          }
          case "SEX":
            if (value === "M" || value === "F" || value === "U") person.sex = value;
            break;
          case "FAMS":
            person.familiesAsSpouse.push(value.replace(/@/g, ""));
            break;
          case "FAMC":
            person.familiesAsChild.push(value.replace(/@/g, ""));
            break;
          case "DEAT":
          case "BURI":
          case "CREM":
            person.deceased = true;
            break;
          case "NOTE":
            // Inline notes only; "@N1@" references to shared note records are ignored.
            if (!value.startsWith("@")) person.note = value;
            break;
        }
      } else if (level === 2) {
        if (level1Tag === "BIRT") {
          if (tag === "DATE" && !person.birthDate) person.birthDate = value;
          if (tag === "PLAC" && !person.birthPlace) person.birthPlace = value;
        } else if (level1Tag === "DEAT") {
          if (tag === "DATE" && !person.deathDate) person.deathDate = value;
          if (tag === "PLAC" && !person.deathPlace) person.deathPlace = value;
        } else if (level1Tag === "NOTE" && person.note !== undefined) {
          if (tag === "CONT") person.note += "\n" + value;
          if (tag === "CONC") person.note += value;
        }
      }
    } else {
      const family = families.get(currentId)!;

      if (level === 1) {
        level1Tag = tag;
        const refValue = value.replace(/@/g, "");
        switch (tag) {
          case "HUSB":
            family.husbandId = refValue;
            break;
          case "WIFE":
            family.wifeId = refValue;
            break;
          case "CHIL":
            family.childIds.push(refValue);
            break;
        }
      } else if (level === 2 && level1Tag === "MARR") {
        if (tag === "DATE" && !family.marriageDate) family.marriageDate = value;
        if (tag === "PLAC" && !family.marriagePlace) family.marriagePlace = value;
      }
    }
  }

  return { persons, families };
}

export function toDataset(data: GedcomData): GedcomDataset {
  return { persons: Array.from(data.persons.values()), families: Array.from(data.families.values()) };
}

/** Extract all notable events sorted by year. */
export function extractEvents(data: GedcomDataset): GedcomEvent[] {
  const events: GedcomEvent[] = [];

  for (const person of data.persons) {
    if (person.isPrivate) continue;
    const by = gedcomYear(person.birthDate);
    if (by && person.birthDate) {
      events.push({
        year: by,
        type: "birth",
        personId: person.id,
        description: `Geburt von ${person.fullName}`,
        date: person.birthDate,
        place: person.birthPlace,
      });
    }
    const dy = gedcomYear(person.deathDate);
    if (dy && person.deathDate) {
      events.push({
        year: dy,
        type: "death",
        personId: person.id,
        description: `Tod von ${person.fullName}`,
        date: person.deathDate,
        place: person.deathPlace,
      });
    }
  }

  for (const family of data.families) {
    const my = gedcomYear(family.marriageDate);
    if (my && family.marriageDate) {
      events.push({
        year: my,
        type: "marriage",
        familyId: family.id,
        description: "Heirat",
        date: family.marriageDate,
        place: family.marriagePlace,
      });
    }
  }

  return events.sort((a, b) => a.year - b.year);
}
