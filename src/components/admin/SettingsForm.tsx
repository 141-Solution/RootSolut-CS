"use client";

import { useActionState, useState } from "react";
import { saveSettingsAction, type ActionState } from "@/app/admin/actions";
import type { SiteSettings } from "@/lib/content/types";
import { Field, FormMessage, SubmitButton, inputClass } from "./ui";

export default function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveSettingsAction, {});
  const [hideLiving, setHideLiving] = useState(settings.hideLiving);
  const [threshold, setThreshold] = useState(String(settings.livingYearsThreshold));

  return (
    <form action={formAction} className="space-y-4">
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          name="hideLiving"
          checked={hideLiving}
          onChange={(e) => setHideLiving(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[var(--green-deep)]"
        />
        <span className="text-sm">
          <span className="font-semibold text-stone-800">Lebende Personen anonymisieren</span>
          <span className="block text-stone-600">
            Name, Daten und Orte werden durch „Lebende Person“ ersetzt. Empfohlen (DSGVO).
          </span>
        </span>
      </label>
      <Field
        label="Als lebend gilt, wer ohne Sterbeeintrag jünger ist als … Jahre"
        htmlFor="livingYearsThreshold"
        error={state.fieldErrors?.livingYearsThreshold}
      >
        <input
          id="livingYearsThreshold"
          name="livingYearsThreshold"
          type="number"
          min={50}
          max={150}
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
          className={`${inputClass} max-w-32`}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton>Einstellungen speichern</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
