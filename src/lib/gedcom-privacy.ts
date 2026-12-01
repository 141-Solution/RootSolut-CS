import { gedcomYear, type GedcomDataset, type GedcomPerson } from "./gedcom-parser";

/**
 * Privacy filter for genealogical data (DSGVO / § 7 of the project contract):
 * data of living persons may only be published with their consent. By default every
 * person who is *probably* alive is replaced by an anonymous placeholder. The family
 * links stay intact, so the tree structure still works.
 *
 * A person counts as deceased if the file has a death/burial record, or if their
 * (estimated) birth year lies more than `yearsThreshold` years in the past.
 * Without any date information – not even from relatives – we err on the side of caution.
 */

const GENERATION_YEARS = 25;

export interface PrivacyOptions {
  hideLiving: boolean;
  yearsThreshold: number;
}

function estimateBirthYears(data: GedcomDataset): Map<string, number | null> {
  const personById = new Map(data.persons.map((p) => [p.id, p]));
  const familyById = new Map(data.families.map((f) => [f.id, f]));
  const estimate = new Map<string, number | null>();

  for (const p of data.persons) {
    estimate.set(p.id, gedcomYear(p.birthDate) ?? (gedcomYear(p.deathDate) ? gedcomYear(p.deathDate)! - 60 : null));
  }

  // Propagate estimates through the family graph a few times (parents, children, spouses).
  for (let round = 0; round < 4; round++) {
    let changed = false;
    for (const p of data.persons) {
      if (estimate.get(p.id) != null) continue;
      const candidates: number[] = [];
      for (const famId of p.familiesAsChild) {
        const fam = familyById.get(famId);
        for (const parentId of [fam?.husbandId, fam?.wifeId]) {
          const y = parentId ? estimate.get(parentId) : null;
          if (y != null) candidates.push(y + GENERATION_YEARS);
        }
      }
      for (const famId of p.familiesAsSpouse) {
        const fam = familyById.get(famId);
        if (!fam) continue;
        for (const childId of fam.childIds) {
          const y = estimate.get(childId);
          if (y != null) candidates.push(y - GENERATION_YEARS);
        }
        const spouseId = fam.husbandId === p.id ? fam.wifeId : fam.husbandId;
        const y = spouseId && personById.has(spouseId) ? estimate.get(spouseId) : null;
        if (y != null) candidates.push(y);
        const my = gedcomYear(fam.marriageDate);
        if (my) candidates.push(my - GENERATION_YEARS);
      }
      if (candidates.length) {
        // Use the latest estimate – the cautious choice for privacy.
        estimate.set(p.id, Math.max(...candidates));
        changed = true;
      }
    }
    if (!changed) break;
  }
  return estimate;
}

export function isProbablyLiving(
  person: GedcomPerson,
  estimatedBirthYear: number | null,
  yearsThreshold: number,
  now = new Date().getFullYear()
): boolean {
  if (person.deceased || person.deathDate) return false;
  if (estimatedBirthYear == null) return true;
  return estimatedBirthYear > now - yearsThreshold;
}

export function applyPrivacy(data: GedcomDataset, options: PrivacyOptions): GedcomDataset {
  if (!options.hideLiving) return data;

  const estimates = estimateBirthYears(data);
  const privateIds = new Set<string>();

  const persons = data.persons.map((p): GedcomPerson => {
    if (!isProbablyLiving(p, estimates.get(p.id) ?? null, options.yearsThreshold)) {
      return p;
    }
    privateIds.add(p.id);
    return {
      id: p.id,
      firstName: "Lebende",
      lastName: "Person",
      fullName: "Lebende Person",
      familiesAsSpouse: p.familiesAsSpouse,
      familiesAsChild: p.familiesAsChild,
      isPrivate: true,
    };
  });

  const families = data.families.map((f) =>
    (f.husbandId && privateIds.has(f.husbandId)) || (f.wifeId && privateIds.has(f.wifeId))
      ? { ...f, marriageDate: undefined, marriagePlace: undefined }
      : f
  );

  return { persons, families };
}
