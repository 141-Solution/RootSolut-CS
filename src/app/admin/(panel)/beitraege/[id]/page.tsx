import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleForm from "@/components/admin/ArticleForm";
import DeleteArticleButton from "@/components/admin/DeleteArticleButton";
import { getArticleById } from "@/lib/content/repository";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Beitrag bearbeiten" };

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ neu?: string }>;
}) {
  const [{ id }, { neu }] = await Promise.all([params, searchParams]);
  const article = await getArticleById(id);
  if (!article) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin/beitraege" className="text-sm text-stone-600 hover:underline">← Alle Beiträge</Link>
          <h1 className="mt-1 text-4xl font-semibold text-[var(--brown-deep)]">Beitrag bearbeiten</h1>
          <p className="text-xs text-stone-500">Zuletzt gespeichert {formatDateTime(article.updatedAt)}</p>
        </div>
        <DeleteArticleButton id={article.id} />
      </div>
      <ArticleForm article={article} justCreated={neu === "1"} />
    </div>
  );
}
