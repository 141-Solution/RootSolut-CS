import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getSession, isLoginConfigured } from "@/lib/auth";

export const metadata = { title: "Anmelden" };

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <Link href="/" className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--brown-deep)]">
            Die Schwiesselmänner
          </Link>
          <p className="mt-1 text-sm text-stone-600">Verwaltung</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          {isLoginConfigured() ? (
            <LoginForm />
          ) : (
            <div className="space-y-2 text-sm text-stone-700">
              <p className="font-semibold">Der Login ist noch nicht eingerichtet.</p>
              <p>
                Bitte die Umgebungsvariablen <code>ADMIN_PASSWORD</code> und <code>SESSION_SECRET</code> setzen
                (lokal in <code>.env.local</code>, auf Vercel unter Settings → Environment Variables).
              </p>
            </div>
          )}
        </div>
        <p className="mt-4 text-center text-sm">
          <Link href="/" className="text-stone-500 hover:underline">← Zur Website</Link>
        </p>
      </div>
    </div>
  );
}
