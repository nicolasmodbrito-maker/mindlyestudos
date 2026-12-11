import { NextResponse } from "next/server";
import { esquemaNovoPedido } from "@/lib/pedidos";
import { modoDados } from "@/lib/server/ambiente";
import { estaLogado } from "@/lib/server/auth";
import { inserirPedido, listarPedidos } from "@/lib/server/dados";

export const dynamic = "force-dynamic";

const naoLogado = () => NextResponse.json({ erro: "Faça login no painel." }, { status: 401 });
const demo = () => NextResponse.json({ erro: "No modo demonstração os dados ficam no navegador.", modo: "demo" }, { status: 409 });

export async function GET() {
  if (!(await estaLogado())) return naoLogado();
  if (modoDados() === "demo") return demo();
  return NextResponse.json({ pedidos: await listarPedidos() });
}

/** Cadastro manual (pedido que chegou pelo Instagram, telefone…). */
export async function POST(req: Request) {
  if (!(await estaLogado())) return naoLogado();
  if (modoDados() === "demo") return demo();
  const lido = esquemaNovoPedido.safeParse(await req.json().catch(() => null));
  if (!lido.success) return NextResponse.json({ erro: lido.error.issues[0]?.message ?? "Confira os campos." }, { status: 400 });
  return NextResponse.json({ pedido: await inserirPedido(lido.data, "painel") });
}
