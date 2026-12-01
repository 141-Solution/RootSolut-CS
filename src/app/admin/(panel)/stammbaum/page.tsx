import GedcomUpload from "@/components/admin/GedcomUpload";
import SettingsForm from "@/components/admin/SettingsForm";
import { Card } from "@/components/admin/ui";
import { getGedcomMeta, getPublicGedcom, getSettings } from "@/lib/content/repository";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Stammbaum" };

export default async function GedcomAdminPage() {
  const [meta, settings, publicData] = await Promise.all([getGedcomMeta(), getSettings(), getPublicGedcom()]);
  const hidden = publicData.persons.filter((p) => p.isPrivate).length;

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-semibold text-[var(--brown-deep)]">Stammbaum</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Aktuelle Datei">
          {meta ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              <dt className="text-stone-500">Datei</dt>
              <dd className="break-all font-medium">{meta.fileName}</dd>
              <dt className="text-stone-500">Hochgeladen</dt>
              <dd>{formatDateTime(meta.uploadedAt)}</dd>
              <dt className="text-stone-500">Größe</dt>
              <dd>{(meta.size / 1024).toLocaleString("de-DE", { maximumFractionDigits: 0 })} KB</dd>
              <dt className="text-stone-500">Personen</dt>
              <dd>
                {meta.personCount}
                {hidden > 0 && <span className="text-stone-500"> (davon {hidden} als „Lebende Person“ anonymisiert)</span>}
              </dd>
              <dt className="text-stone-500">Familien</dt>
              <dd>{meta.familyCount}</dd>
            </dl>
          ) : (
            <p className="text-sm text-stone-600">Es wurde noch keine GEDCOM-Datei hochgeladen.</p>
          )}
          {meta && !meta.fileName.endsWith("(lokal)") && (
            <a href="/api/admin/gedcom" className="mt-4 inline-block text-sm font-semibold text-[var(--green-deep)] hover:underline">
              Aktuelle Datei herunterladen
            </a>
          )}
        </Card>

        <Card title="Neue Datei hochladen" description="Exportiere den Stammbaum z. B. aus Ancestry als GEDCOM und lade ihn hier hoch.">
          <GedcomUpload />
        </Card>
      </div>

      <Card
        title="Datenschutz"
        description="Daten lebender Personen dürfen nur mit deren Zustimmung veröffentlicht werden."
      >
        <SettingsForm settings={settings} />
      </Card>
    </div>
  );
}
