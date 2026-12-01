import Link from "next/link";
import ChronologyForm from "@/components/admin/ChronologyForm";
import { getChronology } from "@/lib/content/repository";

export const metadata = { title: "Chronologie bearbeiten" };

export default async function ChronologyAdminPage() {
  const page = await getChronology();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-semibold text-[var(--brown-deep)]">Chronologie</h1>
        <Link href="/chronologie" target="_blank" className="text-sm font-semibold text-[var(--green-deep)] hover:underline">
          Seite ansehen ↗
        </Link>
      </div>
      <ChronologyForm page={page} />
    </div>
  );
}
