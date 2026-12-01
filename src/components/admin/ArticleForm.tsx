"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { saveArticleAction, type ActionState } from "@/app/admin/actions";
import { ARTICLE_STATUS_LABELS, type Article, type ArticleStatus } from "@/lib/content/types";
import { slugify } from "@/lib/slug";
import RichTextEditor from "./RichTextEditor";
import { Card, Field, FormMessage, SubmitButton, inputClass } from "./ui";
import { uploadImage } from "./upload";

interface Props {
  article?: Article;
  defaultAuthor?: string;
  justCreated?: boolean;
}

export default function ArticleForm({ article, defaultAuthor, justCreated }: Props) {
  const [state, formAction] = useActionState<ActionState, FormData>(
    saveArticleAction,
    justCreated ? { ok: true, message: "Beitrag angelegt." } : {}
  );
  const err = state.fieldErrors ?? {};

  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  // For new articles the slug follows the title until it is edited manually.
  const [slugTouched, setSlugTouched] = useState(Boolean(article));
  const [status, setStatus] = useState<ArticleStatus>(article?.status ?? "draft");
  // All fields are controlled: React 19 resets uncontrolled fields after a form action.
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [date, setDate] = useState(article?.date ?? new Date().toISOString().slice(0, 10));
  const [author, setAuthor] = useState(article?.author ?? defaultAuthor ?? "");
  const [cover, setCover] = useState(article?.coverImage ?? "");
  const [coverError, setCoverError] = useState<string | null>(null);
  const [coverUploading, setCoverUploading] = useState(false);
  const coverInput = useRef<HTMLInputElement>(null);

  const onCover = async (file?: File) => {
    if (!file) return;
    setCoverError(null);
    setCoverUploading(true);
    try {
      setCover(await uploadImage(file));
    } catch (e) {
      setCoverError(e instanceof Error ? e.message : "Upload fehlgeschlagen.");
    } finally {
      setCoverUploading(false);
    }
  };

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <input type="hidden" name="id" value={article?.id ?? ""} />
      <input type="hidden" name="coverImage" value={cover} />

      <div className="min-w-0 space-y-5">
        <Field label="Titel" htmlFor="title" error={err.title}>
          <input
            id="title"
            name="title"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            className={`${inputClass} text-lg font-semibold`}
            placeholder="Titel des Beitrags"
          />
        </Field>

        <Field label="Inhalt" error={err.contentHtml}>
          <RichTextEditor name="contentHtml" initialHtml={article?.contentHtml ?? ""} placeholder="Beitrag schreiben …" />
        </Field>

        <Field label="Kurzbeschreibung" htmlFor="excerpt" hint="Erscheint in der Übersicht. Leer lassen, um den Anfang des Textes zu verwenden.">
          <textarea id="excerpt" name="excerpt" rows={3} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className={inputClass} />
        </Field>
      </div>

      <aside className="space-y-5">
        <Card>
          <div className="space-y-4">
            <Field label="Status" htmlFor="status" error={err.status}>
              <select
                id="status"
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                className={inputClass}
              >
                {(Object.keys(ARTICLE_STATUS_LABELS) as ArticleStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {ARTICLE_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Datum" htmlFor="date" error={err.date}>
              <input
                id="date"
                name="date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Autor" htmlFor="author">
              <input id="author" name="author" value={author} onChange={(e) => setAuthor(e.target.value)} className={inputClass} />
            </Field>

            <Field label="URL" htmlFor="slug" error={err.slug} hint={`/tagesloehnerei/${slug || "…"}`}>
              <input
                id="slug"
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                className={`${inputClass} font-mono text-xs`}
              />
            </Field>

            <FormMessage state={state} />
            <div className="flex flex-wrap items-center gap-3">
              <SubmitButton>{status === "published" ? "Speichern & veröffentlichen" : "Speichern"}</SubmitButton>
              {article?.status === "published" && (
                <Link href={`/tagesloehnerei/${article.slug}`} target="_blank" className="text-sm font-semibold text-[var(--green-deep)] hover:underline">
                  Ansehen ↗
                </Link>
              )}
            </div>
          </div>
        </Card>

        <Card title="Titelbild">
          {cover ? (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt="" className="aspect-[16/10] w-full rounded-xl object-cover" />
              <button type="button" onClick={() => setCover("")} className="text-sm text-red-700 hover:underline">
                Entfernen
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => coverInput.current?.click()}
              disabled={coverUploading}
              className="flex aspect-[16/10] w-full items-center justify-center rounded-xl border-2 border-dashed border-stone-300 text-sm text-stone-500 hover:border-[var(--green-deep)] hover:text-[var(--green-deep)]"
            >
              {coverUploading ? "Lädt hoch …" : "+ Bild auswählen"}
            </button>
          )}
          <input
            ref={coverInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => onCover(e.target.files?.[0])}
          />
          {(coverError || err.coverImage) && <p className="mt-2 text-sm text-red-700">{coverError ?? err.coverImage}</p>}
        </Card>
      </aside>
    </form>
  );
}
