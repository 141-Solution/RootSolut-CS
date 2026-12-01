import Link from "next/link";
import ArticleForm from "@/components/admin/ArticleForm";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Neuer Beitrag" };

export default async function NewArticlePage() {
  await requireAdmin();
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/beitraege" className="text-sm text-stone-600 hover:underline">← Alle Beiträge</Link>
        <h1 className="mt-1 text-4xl font-semibold text-[var(--brown-deep)]">Neuer Beitrag</h1>
      </div>
      <ArticleForm defaultAuthor="Christian Schwießelmann" />
    </div>
  );
}
