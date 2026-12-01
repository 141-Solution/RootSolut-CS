import { getPublicGedcom } from "@/lib/content/repository";
import { gedcomYear } from "@/lib/gedcom-parser";
import StammbaumClient from "@/components/StammbaumClient";

export const metadata = {
  title: "Stammbaum",
  description: "Personen und Familien der Schwiesselmänner.",
};

export default async function StammbaumPage() {
  const data = await getPublicGedcom();

  // Persons for the search list: anonymised living persons are left out
  // (they still appear as placeholders inside the tree view).
  const listed = data.persons
    .filter((p) => !p.isPrivate)
    .sort((a, b) => {
      const ya = gedcomYear(a.birthDate) ?? 0;
      const yb = gedcomYear(b.birthDate) ?? 0;
      if (ya !== yb) return yb - ya; // youngest first
      return a.fullName.localeCompare(b.fullName, "de");
    });

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="section-shell rounded-[2rem] px-5 py-7 sm:px-8 sm:py-9">
        <h1 className="mb-2 text-5xl font-semibold text-[var(--brown-deep)] sm:text-6xl">Stammbaum</h1>
        <p className="text-base text-[rgba(45,36,23,0.78)] sm:text-lg">
          {data.persons.length} Personen und {data.families.length} Familien erfasst.
        </p>
        {data.persons.length !== listed.length && (
          <p className="mt-2 text-sm text-stone-500">
            Aus Datenschutzgründen werden die Angaben zu lebenden Personen nicht angezeigt.
          </p>
        )}
      </div>

      <StammbaumClient persons={listed} allPersons={data.persons} families={data.families} />
    </div>
  );
}
