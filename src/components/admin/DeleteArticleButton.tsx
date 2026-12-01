"use client";

import { useState } from "react";
import { deleteArticleAction } from "@/app/admin/actions";

/** Two-step delete button (no browser confirm dialog). */
export default function DeleteArticleButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="text-sm font-semibold text-red-700 hover:underline">
        Beitrag löschen
      </button>
    );
  }
  return (
    <form action={deleteArticleAction} className="flex items-center gap-3">
      <input type="hidden" name="id" value={id} />
      <span className="text-sm text-stone-700">Endgültig löschen?</span>
      <button type="submit" className="rounded-full bg-red-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-800">
        Ja, löschen
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="text-sm text-stone-600 hover:underline">
        Abbrechen
      </button>
    </form>
  );
}
