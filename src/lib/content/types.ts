/** Content model of the CMS. All objects are stored as JSON in the storage layer. */

export type ArticleStatus = "draft" | "announced" | "published";

export const ARTICLE_STATUS_LABELS: Record<ArticleStatus, string> = {
  draft: "Entwurf (unsichtbar)",
  announced: "Angekündigt (Titel als „Demnächst“ sichtbar)",
  published: "Veröffentlicht",
};

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  /** Publication date, YYYY-MM-DD */
  date: string;
  status: ArticleStatus;
  /** Sanitised HTML produced by the WYSIWYG editor */
  contentHtml: string;
  coverImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChronologyPage {
  title: string;
  lead: string;
  /** Sanitised HTML. Each <h2> becomes a chapter with an entry in the table of contents. */
  contentHtml: string;
  signature: string;
  updatedAt: string | null;
}

export interface SiteSettings {
  /** Hide details of persons who are probably still alive (DSGVO). */
  hideLiving: boolean;
  /** Persons born less than this many years ago (without death record) count as living. */
  livingYearsThreshold: number;
}

export interface GedcomMeta {
  fileName: string;
  uploadedAt: string;
  size: number;
  personCount: number;
  familyCount: number;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  hideLiving: true,
  livingYearsThreshold: 100,
};
