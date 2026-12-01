import "server-only";
import fs from "fs/promises";
import path from "path";
import { decodeGedcom, parseGedcom, toDataset, type GedcomDataset } from "./gedcom-parser";
import type { GedcomMeta } from "./content/types";

const GEDCOM_DIR = path.join(process.cwd(), "data/gedcom");

/**
 * Local development fallback: if no GEDCOM has been uploaded via the admin area yet,
 * parse all .ged files from data/gedcom/. On Vercel this folder does not exist
 * (it is gitignored) – there the upload in /admin/stammbaum is the only source.
 */
export async function loadLocalGedcomFallback(): Promise<{ meta: GedcomMeta; data: GedcomDataset } | null> {
  let files: string[];
  try {
    files = (await fs.readdir(GEDCOM_DIR)).filter((f) => f.toLowerCase().endsWith(".ged"));
  } catch {
    return null;
  }
  if (files.length === 0) return null;

  const persons = new Map<string, GedcomDataset["persons"][number]>();
  const families = new Map<string, GedcomDataset["families"][number]>();
  let size = 0;
  let latest = 0;

  for (const file of files) {
    const full = path.join(GEDCOM_DIR, file);
    const [bytes, stat] = await Promise.all([fs.readFile(full), fs.stat(full)]);
    size += stat.size;
    latest = Math.max(latest, stat.mtimeMs);
    const parsed = parseGedcom(decodeGedcom(bytes));
    for (const [id, p] of parsed.persons) persons.set(id, p);
    for (const [id, f] of parsed.families) families.set(id, f);
  }

  const data = toDataset({ persons, families });
  return {
    meta: {
      fileName: `${files.join(", ")} (lokal)`,
      uploadedAt: new Date(latest).toISOString(),
      size,
      personCount: data.persons.length,
      familyCount: data.families.length,
    },
    data,
  };
}
