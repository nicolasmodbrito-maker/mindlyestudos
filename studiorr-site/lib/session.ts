/**
 * Sessão do painel (JWT HS256 em cookie httpOnly). Sem "server-only" porque o
 * proxy.ts também usa para validar o cookie.
 */
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "rr_admin";
export const SESSION_DAYS = 30;

function secretKey(secret: string) {
  return new TextEncoder().encode("session:" + secret);
}

/** Segredo da sessão. Em produção, sem SESSION_SECRET válido ninguém entra (nunca usa o segredo de exemplo). */
export function resolveSecret(): string | null {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") return null;
  return "studiorr-dev-secret-change-me-0000000000";
}

export async function signSession(secret: string) {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey(secret));
}

export async function verifySession(token: string | undefined, secret: string | null) {
  if (!token || !secret) return false;
  try {
    const { payload } = await jwtVerify(token, secretKey(secret), { algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
}
