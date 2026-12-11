import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { segredoSessao } from "./ambiente";
import { COOKIE_SESSAO, DIAS_SESSAO, assinarSessao, sessaoValida } from "./sessao";

export async function estaLogado() {
  const loja = await cookies();
  return sessaoValida(loja.get(COOKIE_SESSAO)?.value, segredoSessao());
}

/** Use no topo das páginas do painel e nas rotas /api/admin (o proxy já protege, isto é a segunda camada). */
export async function exigirLogin() {
  if (!(await estaLogado())) redirect("/admin/login");
}

export async function iniciarSessao() {
  const segredo = segredoSessao();
  if (!segredo) throw new Error("Defina SESSION_SECRET (mínimo 32 caracteres).");
  const token = await assinarSessao(segredo);
  const loja = await cookies();
  loja.set(COOKIE_SESSAO, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DIAS_SESSAO * 24 * 60 * 60,
  });
}

export async function encerrarSessao() {
  const loja = await cookies();
  loja.delete(COOKIE_SESSAO);
}

export function comparacaoSegura(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}
