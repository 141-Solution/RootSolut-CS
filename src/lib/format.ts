/** Date formatting helpers (German locale, fixed time zone for consistent server rendering). */

const TZ = "Europe/Berlin";

export function formatDate(isoDate: string): string {
  const d = new Date(isoDate.length === 10 ? `${isoDate}T12:00:00Z` : isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("de-DE", { year: "numeric", month: "long", day: "numeric", timeZone: TZ });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: TZ });
}
