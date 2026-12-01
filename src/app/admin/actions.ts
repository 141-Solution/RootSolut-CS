"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { checkCredentials, endSession, isLoginConfigured, requireAdmin, startSession } from "@/lib/auth";
import { isSessionConfigured } from "@/lib/auth/session";
import {
  deleteArticle,
  getArticleById,
  isSlugTaken,
  saveArticle,
  saveChronology,
  saveSettings,
} from "@/lib/content/repository";
import { sanitizeRichText, stripHtml } from "@/lib/content/sanitize";
import type { ArticleStatus } from "@/lib/content/types";
import { SLUG_PATTERN, slugify } from "@/lib/slug";

/** Result shape shared by all form actions (used with useActionState). */
export interface ActionState {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
}

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Unbekannter Fehler.";
}

// ── Login / Logout ────────────────────────────────────────────────────────────

export async function loginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!isLoginConfigured() || !isSessionConfigured()) {
    return { message: "Der Login ist noch nicht eingerichtet (ADMIN_PASSWORD / SESSION_SECRET fehlen)." };
  }
  if (!checkCredentials(str(fd, "username"), String(fd.get("password") ?? ""))) {
    // Slow down brute-force attempts.
    await new Promise((r) => setTimeout(r, 1000));
    return { message: "Benutzername oder Passwort ist falsch." };
  }
  await startSession(str(fd, "username"));
  redirect("/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

// ── Articles ──────────────────────────────────────────────────────────────────

const STATUSES: ArticleStatus[] = ["draft", "announced", "published"];

export async function saveArticleAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();

  const id = str(fd, "id");
  const title = str(fd, "title");
  const slug = str(fd, "slug") || slugify(title);
  const author = str(fd, "author");
  const date = str(fd, "date");
  const status = str(fd, "status") as ArticleStatus;
  const coverImage = str(fd, "coverImage");
  const contentHtml = sanitizeRichText(String(fd.get("contentHtml") ?? ""));
  const excerpt = str(fd, "excerpt") || stripHtml(contentHtml).slice(0, 220);

  const fieldErrors: Record<string, string> = {};
  if (!title) fieldErrors.title = "Bitte einen Titel eingeben.";
  if (!SLUG_PATTERN.test(slug)) fieldErrors.slug = "Nur Kleinbuchstaben, Ziffern und Bindestriche.";
  else if (await isSlugTaken(slug, id || undefined)) fieldErrors.slug = "Diese URL wird bereits verwendet.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fieldErrors.date = "Bitte ein gültiges Datum wählen.";
  if (!STATUSES.includes(status)) fieldErrors.status = "Ungültiger Status.";
  if (coverImage && !coverImage.startsWith("/media/")) fieldErrors.coverImage = "Ungültiges Titelbild.";
  if (status === "published" && !stripHtml(contentHtml)) fieldErrors.contentHtml = "Ein veröffentlichter Beitrag braucht Inhalt.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, message: "Bitte die markierten Felder prüfen." };

  const existing = id ? await getArticleById(id) : null;
  if (id && !existing) return { message: "Der Beitrag existiert nicht mehr." };
  const now = new Date().toISOString();
  const articleId = existing?.id ?? randomUUID();

  try {
    await saveArticle({
      id: articleId,
      slug,
      title,
      excerpt,
      author,
      date,
      status,
      contentHtml,
      coverImage: coverImage || undefined,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
  } catch (err) {
    return { message: `Speichern fehlgeschlagen: ${errorMessage(err)}` };
  }

  if (!existing) redirect(`/admin/beitraege/${articleId}?neu=1`);
  return { ok: true, message: "Gespeichert." };
}

export async function deleteArticleAction(fd: FormData) {
  await requireAdmin();
  await deleteArticle(str(fd, "id"));
  redirect("/admin/beitraege");
}

// ── Chronology ────────────────────────────────────────────────────────────────

export async function saveChronologyAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const title = str(fd, "title");
  if (!title) return { fieldErrors: { title: "Bitte einen Titel eingeben." } };
  try {
    await saveChronology({
      title,
      lead: str(fd, "lead"),
      signature: str(fd, "signature"),
      contentHtml: String(fd.get("contentHtml") ?? ""),
    });
  } catch (err) {
    return { message: `Speichern fehlgeschlagen: ${errorMessage(err)}` };
  }
  return { ok: true, message: "Gespeichert." };
}

// ── Settings ──────────────────────────────────────────────────────────────────

export async function saveSettingsAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const threshold = parseInt(str(fd, "livingYearsThreshold"), 10);
  if (!Number.isFinite(threshold) || threshold < 50 || threshold > 150) {
    return { fieldErrors: { livingYearsThreshold: "Bitte einen Wert zwischen 50 und 150 eingeben." } };
  }
  try {
    await saveSettings({ hideLiving: fd.get("hideLiving") === "on", livingYearsThreshold: threshold });
  } catch (err) {
    return { message: `Speichern fehlgeschlagen: ${errorMessage(err)}` };
  }
  return { ok: true, message: "Einstellungen gespeichert." };
}
