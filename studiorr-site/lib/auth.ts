import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionSecret } from "./secrets";
import { SESSION_COOKIE, SESSION_DAYS, resolveSecret, signSession, verifySession } from "./session";

export async function isAdmin() {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value, resolveSecret());
}

/** Use no topo de páginas e Server Actions do painel. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function startSession() {
  const token = await signSession(sessionSecret());
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function endSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Páginas do painel: exige login e, na hospedagem, um banco ligado (senão mostra a tela de configuração). */
export async function requirePanel() {
  await requireAdmin();
  const { databaseMissing } = await import("./db");
  if (databaseMissing()) redirect("/admin/configurar");
}
