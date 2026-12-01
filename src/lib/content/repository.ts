import "server-only";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { readJson, storage, writeJson } from "@/lib/storage";
import { loadLocalGedcomFallback } from "@/lib/gedcom-loader";
import { applyPrivacy } from "@/lib/gedcom-privacy";
import type { GedcomDataset } from "@/lib/gedcom-parser";
import { chronologySeedSections } from "@/content/chronologie-seed";
import { sanitizeRichText } from "./sanitize";
import {
  DEFAULT_SETTINGS,
  type Article,
  type ChronologyPage,
  type GedcomMeta,
  type SiteSettings,
} from "./types";

/**
 * Central data access for the whole site.
 * Reads are cached (Next.js data cache, tagged); every write invalidates the matching tag
 * and re-renders the public pages, so changes from the admin area are visible immediately.
 */

const KEYS = {
  articles: "content/articles.json",
  chronology: "content/chronologie.json",
  settings: "content/settings.json",
  gedcomParsed: "gedcom/current.json",
  gedcomRaw: "gedcom/current.ged",
} as const;

const TAGS = {
  articles: "cms-articles",
  chronology: "cms-chronology",
  settings: "cms-settings",
  gedcom: "cms-gedcom",
} as const;

function invalidate(tag: string) {
  revalidateTag(tag);
  revalidatePath("/", "layout");
}

// ── Articles ──────────────────────────────────────────────────────────────────

export const getAllArticles = unstable_cache(
  async (): Promise<Article[]> => {
    const articles = (await readJson<Article[]>(KEYS.articles)) ?? [];
    return articles.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  },
  [KEYS.articles],
  { tags: [TAGS.articles] }
);

export async function getPublishedArticles(): Promise<Article[]> {
  return (await getAllArticles()).filter((a) => a.status === "published");
}

export async function getAnnouncedArticles(): Promise<Article[]> {
  return (await getAllArticles()).filter((a) => a.status === "announced");
}

export async function getArticleById(id: string): Promise<Article | null> {
  return (await getAllArticles()).find((a) => a.id === id) ?? null;
}

export async function getPublishedArticleBySlug(slug: string): Promise<Article | null> {
  return (await getPublishedArticles()).find((a) => a.slug === slug) ?? null;
}

export async function saveArticle(input: Article): Promise<void> {
  const article = { ...input, contentHtml: sanitizeRichText(input.contentHtml) };
  // Read uncached to avoid overwriting changes made in the meantime.
  const articles = (await readJson<Article[]>(KEYS.articles)) ?? [];
  const idx = articles.findIndex((a) => a.id === article.id);
  if (idx >= 0) articles[idx] = article;
  else articles.push(article);
  await writeJson(KEYS.articles, articles);
  invalidate(TAGS.articles);
}

export async function deleteArticle(id: string): Promise<void> {
  const articles = (await readJson<Article[]>(KEYS.articles)) ?? [];
  await writeJson(
    KEYS.articles,
    articles.filter((a) => a.id !== id)
  );
  invalidate(TAGS.articles);
}

export async function isSlugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const articles = (await readJson<Article[]>(KEYS.articles)) ?? [];
  return articles.some((a) => a.slug === slug && a.id !== exceptId);
}

// ── Chronology ────────────────────────────────────────────────────────────────

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Converts the original hard-coded chronology into editor HTML. */
function chronologySeed(): ChronologyPage {
  const html = chronologySeedSections
    .map((s) => {
      const paragraphs = s.content
        .split("\n\n")
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
      const subtitle = s.subtitle ? `<p><em>${escapeHtml(s.subtitle)}</em></p>` : "";
      return `<h2>${escapeHtml(s.title)}</h2>${subtitle}${paragraphs}`;
    })
    .join("");
  return {
    title: "Chronologie",
    lead: "Eine kleine Chronologie der Schwießelmänner – von Rostock bis Berlin, vom Mittelalter bis heute.",
    contentHtml: html,
    signature: "Christian Schwießelmann, zu Weihnachten 2025 in Geltow",
    updatedAt: null,
  };
}

export const getChronology = unstable_cache(
  async (): Promise<ChronologyPage> => (await readJson<ChronologyPage>(KEYS.chronology)) ?? chronologySeed(),
  [KEYS.chronology],
  { tags: [TAGS.chronology] }
);

export async function saveChronology(page: Omit<ChronologyPage, "updatedAt">): Promise<void> {
  await writeJson(KEYS.chronology, {
    ...page,
    contentHtml: sanitizeRichText(page.contentHtml),
    updatedAt: new Date().toISOString(),
  } satisfies ChronologyPage);
  invalidate(TAGS.chronology);
}

// ── Settings ──────────────────────────────────────────────────────────────────

export const getSettings = unstable_cache(
  async (): Promise<SiteSettings> => ({ ...DEFAULT_SETTINGS, ...((await readJson<SiteSettings>(KEYS.settings)) ?? {}) }),
  [KEYS.settings],
  { tags: [TAGS.settings] }
);

export async function saveSettings(settings: SiteSettings): Promise<void> {
  await writeJson(KEYS.settings, settings);
  invalidate(TAGS.settings);
}

// ── GEDCOM ────────────────────────────────────────────────────────────────────

interface StoredGedcom {
  meta: GedcomMeta;
  data: GedcomDataset;
}

/** Full, unfiltered dataset – only for the admin area. */
const getStoredGedcom = unstable_cache(
  async (): Promise<StoredGedcom | null> => {
    const stored = await readJson<StoredGedcom>(KEYS.gedcomParsed);
    if (stored) return stored;
    // Local development: fall back to .ged files in data/gedcom/
    return loadLocalGedcomFallback();
  },
  [KEYS.gedcomParsed],
  { tags: [TAGS.gedcom] }
);

export async function getGedcomMeta(): Promise<GedcomMeta | null> {
  return (await getStoredGedcom())?.meta ?? null;
}

/** Dataset for public pages, with the privacy filter applied according to the settings. */
export async function getPublicGedcom(): Promise<GedcomDataset> {
  const [stored, settings] = await Promise.all([getStoredGedcom(), getSettings()]);
  if (!stored) return { persons: [], families: [] };
  return applyPrivacy(stored.data, {
    hideLiving: settings.hideLiving,
    yearsThreshold: settings.livingYearsThreshold,
  });
}

export async function saveGedcom(raw: Uint8Array, meta: GedcomMeta, data: GedcomDataset): Promise<void> {
  // Keep the original file (private) as a backup, then the parsed version used by the site.
  await storage.write(KEYS.gedcomRaw, Buffer.from(raw), "text/plain; charset=utf-8");
  await writeJson(KEYS.gedcomParsed, { meta, data } satisfies StoredGedcom);
  invalidate(TAGS.gedcom);
}

export async function readRawGedcom(): Promise<Buffer | null> {
  return storage.read(KEYS.gedcomRaw);
}
