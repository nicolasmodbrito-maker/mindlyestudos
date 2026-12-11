import { NextResponse } from "next/server";
import { esquemaNovoPedido } from "@/lib/pedidos";
import { modoDados } from "@/lib/server/ambiente";
import { inserirPedido } from "@/lib/server/dados";
import { dentroDoLimite, ipDe } from "@/lib/server/limite";

/** Formulário de orçamento do site. */
export async function POST(req: Request) {
  if (modoDados() === "demo") {
    return NextResponse.json({ erro: "Demonstração: o pedido fica salvo no navegador.", modo: "demo" }, { status: 409 });
  }
  if (!dentroDoLimite(`pedido:${ipDe(req)}`, 6, 10 * 60_000)) {
    return NextResponse.json({ erro: "Recebemos vários pedidos seguidos daqui. Tente de novo em alguns minutos ou chame no WhatsApp." }, { status: 429 });
  }
  const corpo = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!corpo) return NextResponse.json({ erro: "Pedido inválido." }, { status: 400 });

  // Campo invisível: robôs preenchem, pessoas não.
  if (typeof corpo.site === "string" && corpo.site.trim()) return NextResponse.json({ ok: true, id: "SR-OK" });

  const lido = esquemaNovoPedido.safeParse(corpo);
  if (!lido.success) {
    return NextResponse.json({ erro: lido.error.issues[0]?.message ?? "Confira os campos do formulário." }, { status: 400 });
  }
  try {
    const p = await inserirPedido(lido.data, "site");
    return NextResponse.json({ ok: true, id: p.id });
  } catch (err) {
    console.error("[pedidos]", err);
    return NextResponse.json({ erro: "Não conseguimos registrar agora. Chame a gente no WhatsApp, por favor." }, { status: 500 });
  }
}
