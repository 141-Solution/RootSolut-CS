import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { logoutAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { isStorageConfigured } from "@/lib/storage";

/** Layout for all signed-in admin pages. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <>
      <header className="sticky top-0 z-30 bg-[rgba(47,34,24,0.97)] text-stone-50 shadow">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <Link href="/admin" className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--orange-soft)]">
              Verwaltung
            </Link>
            <div className="flex items-center gap-3 text-sm sm:hidden">
              <LogoutButton />
            </div>
          </div>
          <AdminNav />
          <div className="hidden items-center gap-4 text-sm sm:flex">
            <Link href="/" target="_blank" className="text-stone-300 hover:text-white">Website ↗</Link>
            <span className="text-stone-400">{session.sub}</span>
            <LogoutButton />
          </div>
        </div>
      </header>

      {!isStorageConfigured() && (
        <div className="bg-red-700 px-4 py-2 text-center text-sm text-white">
          Kein Speicher verbunden – Änderungen können nicht gespeichert werden. Bitte in Vercel unter „Storage“ einen
          Blob-Store anlegen und mit dem Projekt verbinden.
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </>
  );
}

function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button type="submit" className="rounded-full border border-white/20 px-3 py-1 text-stone-200 hover:bg-white/10">
        Abmelden
      </button>
    </form>
  );
}
