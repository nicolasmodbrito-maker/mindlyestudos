import { NextResponse } from "next/server";
import { modoDados } from "@/lib/server/ambiente";
import { estaLogado } from "@/lib/server/auth";
import { query } from "@/lib/server/db";

export const dynamic = "force-dynamic";

/** Remove os pedidos fictícios de exemplo (quando a loja começa a usar de verdade). */
export async function DELETE() {
  if (!(await estaLogado())) return NextResponse.json({ erro: "Faça login no painel." }, { status: 401 });
  if (modoDados() === "demo") return NextResponse.json({ erro: "No modo demonstração os dados ficam no navegador.", modo: "demo" }, { status: 409 });
  const apagados = await query<{ id: string }>("DELETE FROM pedidos WHERE dados->>'origem' = 'exemplo' RETURNING id");
  return NextResponse.json({ ok: true, apagados: apagados.length });
}
