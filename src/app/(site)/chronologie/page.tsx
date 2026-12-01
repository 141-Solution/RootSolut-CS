import { getChronology } from "@/lib/content/repository";
import { addHeadingAnchors, sanitizeRichText } from "@/lib/content/sanitize";

export const metadata = {
  title: "Chronologie",
  description: "Eine kleine Chronologie der Schwießelmänner.",
};

/** The chronology is a single CMS page; every <h2> becomes a chapter with a TOC entry. */
export default async function ChronologiePage() {
  const page = await getChronology();
  const { html, toc } = addHeadingAnchors(sanitizeRichText(page.contentHtml));

  return (
    <div className="space-y-8 sm:space-y-10 lg:space-y-12">
      <div id="top" className="section-shell scroll-mt-24 rounded-[2rem] px-5 py-7 sm:px-8 sm:py-9">
        <h1 className="mb-3 text-5xl font-semibold text-[var(--brown-deep)] sm:text-6xl">{page.title}</h1>
        {page.lead && (
          <p className="max-w-3xl text-base leading-relaxed text-[rgba(45,36,23,0.78)] sm:text-lg">{page.lead}</p>
        )}
      </div>

      {toc.length > 1 && (
        <nav aria-label="Inhaltsverzeichnis" className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {toc.map((entry, idx) => (
            <a
              key={entry.id}
              href={`#${entry.id}`}
              className="paper-panel rounded-2xl px-4 py-3 text-sm font-medium text-[var(--brown-deep)] transition-colors hover:bg-[rgba(243,214,185,0.45)] hover:text-[var(--green-deep)]"
            >
              <span className="mr-2 text-[var(--orange-deep)] opacity-70">{String(idx + 1).padStart(2, "0")}</span>
              {entry.title}
            </a>
          ))}
        </nav>
      )}

      <div
        className="prose prose-chronik prose-chronology max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      <div className="flex justify-center pt-4">
        <a
          href="#top"
          className="rounded-full bg-[var(--green-deep)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--brown-deep)]"
        >
          ↑ Nach oben
        </a>
      </div>

      {page.signature && (
        <div className="border-t border-[rgba(95,61,40,0.14)] pt-8 text-center text-sm text-stone-500">
          <p className="italic">{page.signature}</p>
        </div>
      )}
    </div>
  );
}
