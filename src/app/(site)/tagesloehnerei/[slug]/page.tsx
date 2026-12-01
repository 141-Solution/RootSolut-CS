import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedArticleBySlug, getPublishedArticles } from "@/lib/content/repository";
import { sanitizeRichText } from "@/lib/content/sanitize";
import { formatDate } from "@/lib/format";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublishedArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const article = await getPublishedArticleBySlug((await params).slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: { title: article.title, description: article.excerpt, images: article.coverImage ? [article.coverImage] : [] },
  };
}

export default async function ArticlePage({ params }: Params) {
  const article = await getPublishedArticleBySlug((await params).slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-4xl">
      <div className="mb-6">
        <Link href="/tagesloehnerei" className="text-sm font-semibold text-[var(--green-deep)] hover:text-[var(--brown-deep)]">
          ← Zurück zur Übersicht
        </Link>
      </div>

      <header className="section-shell mb-8 overflow-hidden rounded-[2rem]">
        {article.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.coverImage} alt="" className="relative z-10 max-h-[28rem] w-full object-cover" />
        )}
        <div className="relative z-10 px-5 py-7 sm:px-8 sm:py-9">
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--orange-deep)] sm:text-sm">
            {formatDate(article.date)}
            {article.author && ` · ${article.author}`}
          </div>
          <h1 className="mb-4 text-4xl font-semibold leading-tight text-[var(--brown-deep)] sm:text-5xl lg:text-6xl">
            {article.title}
          </h1>
          {article.excerpt && (
            <p className="border-l-4 border-[var(--orange-deep)] pl-4 text-base leading-relaxed text-[rgba(45,36,23,0.78)] sm:text-lg">
              {article.excerpt}
            </p>
          )}
        </div>
      </header>

      <div
        className="prose prose-chronik max-w-none rounded-[1.75rem] bg-[rgba(255,250,241,0.72)] px-5 py-6 sm:px-8 sm:py-8"
        dangerouslySetInnerHTML={{ __html: sanitizeRichText(article.contentHtml) }}
      />
    </article>
  );
}
