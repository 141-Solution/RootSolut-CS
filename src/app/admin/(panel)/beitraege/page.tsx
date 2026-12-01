import Link from "next/link";
import { getAllArticles } from "@/lib/content/repository";
import type { ArticleStatus } from "@/lib/content/types";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Beiträge" };

const BADGE: Record<ArticleStatus, { label: string; cls: string }> = {
  published: { label: "Veröffentlicht", cls: "bg-[var(--green-soft)] text-[var(--green-deep)]" },
  announced: { label: "Angekündigt", cls: "bg-[var(--orange-soft)] text-[var(--brown-deep)]" },
  draft: { label: "Entwurf", cls: "bg-stone-200 text-stone-700" },
};

export default async function ArticlesAdminPage() {
  const articles = await getAllArticles();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold text-[var(--brown-deep)]">Beiträge</h1>
          <p className="text-sm text-stone-600">Rubrik „Aus der Tageslöhnerei“</p>
        </div>
        <Link href="/admin/beitraege/neu" className="rounded-full bg-[var(--green-deep)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2b4a31]">
          + Neuer Beitrag
        </Link>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-stone-300 p-10 text-center text-stone-600">
          Noch keine Beiträge. <Link href="/admin/beitraege/neu" className="font-semibold text-[var(--green-deep)] hover:underline">Ersten Beitrag schreiben →</Link>
        </div>
      ) : (
        <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          {articles.map((a) => (
            <li key={a.id}>
              <Link href={`/admin/beitraege/${a.id}`} className="flex flex-col gap-1 px-5 py-4 hover:bg-stone-50 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-stone-900">{a.title}</p>
                  <p className="text-xs text-stone-500">
                    {formatDate(a.date)}
                    {a.author && ` · ${a.author}`} · /tagesloehnerei/{a.slug}
                  </p>
                </div>
                <span className={`self-start rounded-full px-3 py-1 text-xs font-semibold sm:self-auto ${BADGE[a.status].cls}`}>
                  {BADGE[a.status].label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
