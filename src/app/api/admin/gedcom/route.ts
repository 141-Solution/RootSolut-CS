import { guardAdminApi } from "@/lib/auth";
import { readRawGedcom, saveGedcom } from "@/lib/content/repository";
import { decodeGedcom, parseGedcom, toDataset } from "@/lib/gedcom-parser";

/** Vercel functions accept request bodies up to 4.5 MB. */
const MAX_SIZE = 4 * 1024 * 1024;

/**
 * POST /api/admin/gedcom – replaces the family tree with a newly uploaded GEDCOM file.
 * The file is validated and parsed before anything is overwritten.
 */
export async function POST(request: Request) {
  const denied = await guardAdminApi();
  if (denied) return denied;

  let file: File | null = null;
  try {
    const value = (await request.formData()).get("file");
    file = value instanceof File ? value : null;
  } catch {
    return Response.json({ error: "Die Datei konnte nicht gelesen werden." }, { status: 400 });
  }
  if (!file || file.size === 0) {
    return Response.json({ error: "Bitte eine GEDCOM-Datei (.ged) auswählen." }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".ged")) {
    return Response.json({ error: "Nur .ged-Dateien sind erlaubt." }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return Response.json({ error: "Die Datei ist größer als 4 MB." }, { status: 413 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const text = decodeGedcom(bytes);
  if (!/^﻿?\s*0\s+HEAD/.test(text)) {
    return Response.json({ error: "Das ist keine gültige GEDCOM-Datei (Kopfzeile „0 HEAD“ fehlt)." }, { status: 400 });
  }

  const data = toDataset(parseGedcom(text));
  if (data.persons.length === 0) {
    return Response.json({ error: "Die Datei enthält keine Personen." }, { status: 400 });
  }

  const meta = {
    fileName: file.name,
    uploadedAt: new Date().toISOString(),
    size: file.size,
    personCount: data.persons.length,
    familyCount: data.families.length,
  };

  try {
    await saveGedcom(bytes, meta, data);
  } catch (err) {
    console.error("GEDCOM-Upload fehlgeschlagen:", err);
    return Response.json({ error: err instanceof Error ? err.message : "Speichern fehlgeschlagen." }, { status: 500 });
  }

  return Response.json({ ok: true, meta });
}

/** GET /api/admin/gedcom – downloads the currently active GEDCOM file (backup). */
export async function GET() {
  const denied = await guardAdminApi();
  if (denied) return denied;

  const raw = await readRawGedcom();
  if (!raw) return Response.json({ error: "Es wurde noch keine Datei hochgeladen." }, { status: 404 });
  return new Response(new Uint8Array(raw), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="stammbaum.ged"',
      "Cache-Control": "private, no-store",
    },
  });
}
