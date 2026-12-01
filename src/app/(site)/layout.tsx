import Link from "next/link";
import Navigation from "@/components/Navigation";

/** Layout of the public website. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navigation />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">{children}</main>
      <footer className="border-t border-[rgba(95,61,40,0.16)] bg-[rgba(255,248,237,0.9)] px-4 py-6 text-center text-sm text-[var(--brown-deep)] sm:px-6">
        <p>© {new Date().getFullYear()} Die Schwiesselmänner · Ahnenforschung &amp; Familiengeschichte</p>
        <p className="mt-2 text-xs">
          <Link href="/kontakt" className="hover:underline">Kontakt</Link>
          <span className="mx-2 opacity-40">·</span>
          <Link href="/admin" className="opacity-60 hover:underline hover:opacity-100">Verwaltung</Link>
        </p>
      </footer>
    </div>
  );
}
