"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { segredoSessao, senhaPainel } from "@/lib/server/ambiente";
import { comparacaoSegura, encerrarSessao, iniciarSessao } from "@/lib/server/auth";
import { dentroDoLimite, liberar } from "@/lib/server/limite";

export async function entrar(_: unknown, form: FormData): Promise<{ erro?: string }> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!dentroDoLimite(`login:${ip}`, 8, 15 * 60_000)) return { erro: "Muitas tentativas. Aguarde 15 minutos." };

  const esperada = senhaPainel();
  if (!esperada) return { erro: "Defina ADMIN_PASSWORD nas variáveis de ambiente da hospedagem para liberar o painel." };
  if (!segredoSessao()) return { erro: "Defina SESSION_SECRET (mínimo 32 caracteres) nas variáveis de ambiente da hospedagem." };

  const senha = String(form.get("senha") ?? "");
  if (!comparacaoSegura(senha.trim(), esperada)) {
    await new Promise((r) => setTimeout(r, 500));
    return { erro: "Senha incorreta." };
  }
  liberar(`login:${ip}`);
  await iniciarSessao();
  const voltar = String(form.get("voltar") ?? "");
  redirect(voltar.startsWith("/admin") && !voltar.startsWith("//") ? voltar : "/admin");
}

export async function sair() {
  await encerrarSessao();
  redirect("/admin/login");
}
