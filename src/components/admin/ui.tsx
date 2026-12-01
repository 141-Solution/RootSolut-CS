"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/app/admin/actions";

/** Shared form primitives for the admin area. */

export const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm shadow-sm placeholder:text-stone-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[var(--green-deep)]";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-stone-800">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : hint ? (
        <p className="text-xs text-stone-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function SubmitButton({ children, pendingText = "Speichert …" }: { children: ReactNode; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-full bg-[var(--green-deep)] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2b4a31] disabled:opacity-60"
    >
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return (
    <p
      role="status"
      className={`rounded-xl px-4 py-2.5 text-sm ${
        state.ok ? "bg-[var(--green-soft)] text-[var(--green-deep)]" : "bg-red-50 text-red-800"
      }`}
    >
      {state.message}
    </p>
  );
}

export function Card({ title, description, children }: { title?: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      {title && <h2 className="font-[family-name:var(--font-body)] text-lg font-semibold tracking-normal text-stone-900">{title}</h2>}
      {description && <div className="mt-1 text-sm text-stone-600">{description}</div>}
      <div className={title || description ? "mt-5" : ""}>{children}</div>
    </section>
  );
}
