"use client";

import { useActionState, useState } from "react";
import { saveChronologyAction, type ActionState } from "@/app/admin/actions";
import type { ChronologyPage } from "@/lib/content/types";
import RichTextEditor from "./RichTextEditor";
import { Field, FormMessage, SubmitButton, inputClass } from "./ui";

export default function ChronologyForm({ page }: { page: ChronologyPage }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveChronologyAction, {});
  const [title, setTitle] = useState(page.title);
  const [lead, setLead] = useState(page.lead);
  const [signature, setSignature] = useState(page.signature);

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Seitentitel" htmlFor="title" error={state.fieldErrors?.title}>
          <input id="title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Unterschrift am Ende" htmlFor="signature">
          <input id="signature" name="signature" value={signature} onChange={(e) => setSignature(e.target.value)} className={inputClass} />
        </Field>
      </div>
      <Field label="Einleitungssatz" htmlFor="lead">
        <textarea id="lead" name="lead" rows={2} value={lead} onChange={(e) => setLead(e.target.value)} className={inputClass} />
      </Field>
      <Field
        label="Text"
        hint="Jede Überschrift „H2“ wird zu einem eigenen Kapitel mit Eintrag im Inhaltsverzeichnis."
      >
        <RichTextEditor name="contentHtml" initialHtml={page.contentHtml} />
      </Field>
      <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white/95 p-3 shadow-lg backdrop-blur">
        <SubmitButton>Chronologie speichern</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
