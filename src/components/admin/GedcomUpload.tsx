"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type Status = { kind: "idle" } | { kind: "uploading" } | { kind: "error"; message: string } | { kind: "done"; message: string };

/** Drag & drop / file picker upload for a new GEDCOM file. */
export default function GedcomUpload() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [dragging, setDragging] = useState(false);

  const upload = async (file?: File) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".ged")) {
      setStatus({ kind: "error", message: "Bitte eine .ged-Datei auswählen." });
      return;
    }
    setStatus({ kind: "uploading" });
    const body = new FormData();
    body.append("file", file);
    try {
      const res = await fetch("/api/admin/gedcom", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? `Fehler ${res.status}`);
      setStatus({
        kind: "done",
        message: `„${json.meta.fileName}“ übernommen: ${json.meta.personCount} Personen, ${json.meta.familyCount} Familien.`,
      });
      router.refresh();
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Upload fehlgeschlagen." });
    } finally {
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); upload(e.dataTransfer.files[0]); }}
        disabled={status.kind === "uploading"}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragging ? "border-[var(--green-deep)] bg-[var(--green-soft)]" : "border-stone-300 hover:border-[var(--green-deep)] hover:bg-stone-50"
        }`}
      >
        <span className="text-3xl" aria-hidden>🌳</span>
        <span className="font-semibold text-stone-800">
          {status.kind === "uploading" ? "Wird hochgeladen und geprüft …" : "GEDCOM-Datei hierher ziehen oder klicken"}
        </span>
        <span className="text-xs text-stone-500">.ged, max. 4 MB – ersetzt den aktuellen Stammbaum</span>
      </button>
      <input ref={input} type="file" accept=".ged" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
      {status.kind === "error" && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-800">{status.message}</p>}
      {status.kind === "done" && <p className="rounded-xl bg-[var(--green-soft)] px-4 py-2.5 text-sm text-[var(--green-deep)]">{status.message}</p>}
    </div>
  );
}
