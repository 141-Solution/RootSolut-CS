import { SignJWT, jwtVerify } from "jose";

/**
 * Session tokens (signed JWT, HS256) stored in an httpOnly cookie.
 * This file is edge-compatible so it can be used from middleware as well.
 */

export const SESSION_COOKIE = "chronik_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  sub: string; // username
}

function getSecret(): Uint8Array | null {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return new TextEncoder().encode(secret);
  if (process.env.NODE_ENV !== "production") {
    // Convenience for local development only – never used in production.
    return new TextEncoder().encode("dev-only-insecure-session-secret-change-me!!");
  }
  return null;
}

export function isSessionConfigured(): boolean {
  return getSecret() !== null;
}

export async function createSessionToken(username: string): Promise<string> {
  const secret = getSecret();
  if (!secret) throw new Error("SESSION_SECRET ist nicht gesetzt (mindestens 32 Zeichen).");
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(username)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secret);
}

export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  const secret = getSecret();
  if (!token || !secret) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return payload.sub ? { sub: payload.sub } : null;
  } catch {
    return null;
  }
}
