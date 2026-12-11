import { NextResponse, type NextRequest } from "next/server";
import { esquemaAlteracao } from "@/lib/pedidos";
import { modoDados } from "@/lib/server/ambiente";
import { estaLogado } from "@/lib/server/auth";
import { alterarPedido, excluirPedido, obterPedido } from "@/lib/server/dados";

export const dynamic = "force-dynamic";

async function barrar() {
  if (!(await estaLogado())) return NextResponse.json({ erro: "Faça login no painel." }, { status: 401 });
  if (modoDados() === "demo") return NextResponse.json({ erro: "No modo demonstração os dados ficam no navegador.", modo: "demo" }, { status: 409 });
  return null;
}

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/admin/pedidos/[id]">) {
  const b = await barrar();
  if (b) return b;
  const { id } = await ctx.params;
  const p = await obterPedido(id);
  return p ? NextResponse.json({ pedido: p }) : NextResponse.json({ erro: "Pedido não encontrado." }, { status: 404 });
}

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/admin/pedidos/[id]">) {
  const b = await barrar();
  if (b) return b;
  const { id } = await ctx.params;
  const lido = esquemaAlteracao.safeParse(await req.json().catch(() => null));
  if (!lido.success) return NextResponse.json({ erro: lido.error.issues[0]?.message ?? "Alteração inválida." }, { status: 400 });
  const p = await alterarPedido(id, lido.data);
  return p ? NextResponse.json({ pedido: p }) : NextResponse.json({ erro: "Pedido não encontrado." }, { status: 404 });
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/admin/pedidos/[id]">) {
  const b = await barrar();
  if (b) return b;
  const { id } = await ctx.params;
  await excluirPedido(id);
  return NextResponse.json({ ok: true });
}
