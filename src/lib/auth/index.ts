import "server-only";
import { createHash, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "./session";

/**
 * Administrator authentication.
 *
 * Credentials come from environment variables (ADMIN_USERNAME / ADMIN_PASSWORD), so no
 * user database is needed. Every admin page, server action and API route calls
 * `requireAdmin()` itself – the middleware is only a first line of defence.
 */

function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Constant-time string comparison (hashing first makes the lengths equal). */
function safeEqual(a: string, b: string) {
  return timingSafeEqual(sha256(a), sha256(b));
}

export function isLoginConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function checkCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedPass) return false;
  // Evaluate both comparisons to avoid leaking which one failed via timing.
  const userOk = safeEqual(username, expectedUser);
  const passOk = safeEqual(password, expectedPass);
  return userOk && passOk;
}

export async function startSession(username: string) {
  const token = await createSessionToken(username);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/** For pages and server actions: redirects to the login page when not signed in. */
export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

/**
 * For API route handlers: returns an error response or null if the request is allowed.
 * Also checks the Origin header to block cross-site requests (CSRF).
 */
export async function guardAdminApi(): Promise<Response | null> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return Response.json({ error: "Ungültige Herkunft der Anfrage." }, { status: 403 });
  }
  if (!(await getSession())) {
    return Response.json({ error: "Nicht angemeldet." }, { status: 401 });
  }
  return null;
}
