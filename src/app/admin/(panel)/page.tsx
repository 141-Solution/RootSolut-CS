import Link from "next/link";
import { Card } from "@/components/admin/ui";
import { getAllArticles, getChronology, getGedcomMeta } from "@/lib/content/repository";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Übersicht" };

export default async function AdminDashboard() {
  const [articles, chronology, gedcom] = await Promise.all([getAllArticles(), getChronology(), getGedcomMeta()]);
  const published = articles.filter((a) => a.status === "published").length;

  const tiles = [
    {
      href: "/admin/beitraege",
      title: "Beiträge",
      value: `${articles.length}`,
      text: `${published} veröffentlicht, ${articles.length - published} in Arbeit`,
    },
    {
      href: "/admin/chronologie",
      title: "Chronologie",
      value: "1 Seite",
      text: chronology.updatedAt ? `Zuletzt bearbeitet ${formatDateTime(chronology.updatedAt)}` : "Noch nicht bearbeitet (Originaltext)",
    },
    {
      href: "/admin/stammbaum",
      title: "Stammbaum",
      value: gedcom ? `${gedcom.personCount} Personen` : "Keine Daten",
      text: gedcom ? `${gedcom.fileName}, ${formatDateTime(gedcom.uploadedAt)}` : "Bitte eine GEDCOM-Datei hochladen",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-semibold text-[var(--brown-deep)]">Übersicht</h1>
        <Link
          href="/admin/beitraege/neu"
          className="rounded-full bg-[var(--green-deep)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2b4a31]"
        >
          + Neuer Beitrag
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className="group">
            <Card>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--orange-deep)]">{t.title}</p>
              <p className="mt-2 text-3xl font-semibold text-stone-900 group-hover:text-[var(--green-deep)]">{t.value}</p>
              <p className="mt-1 text-sm text-stone-600">{t.text}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card title="So funktioniert's">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-stone-700">
          <li><strong>Beiträge</strong> erscheinen unter „Aus der Tageslöhnerei“, sobald ihr Status „Veröffentlicht“ ist.</li>
          <li>Die <strong>Chronologie</strong> ist eine lange Seite – jede H2-Überschrift wird zu einem Kapitel.</li>
          <li>Für den <strong>Stammbaum</strong> einfach die neueste GEDCOM-Datei hochladen (z. B. Export aus Ancestry). Die alte Datei wird ersetzt.</li>
          <li>Alle Änderungen sind sofort auf der Website sichtbar.</li>
        </ul>
      </Card>
    </div>
  );
}
