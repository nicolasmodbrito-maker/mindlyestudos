import { NextResponse } from "next/server";
import * as z from "zod";
import { esquemaNovoPedido } from "@/lib/pedidos";
import { modoDados } from "@/lib/server/ambiente";
import { estaLogado } from "@/lib/server/auth";
import { lerRegras } from "@/lib/server/dados";
import { escreverResposta } from "@/lib/server/ia";
import { dentroDoLimite, ipDe } from "@/lib/server/limite";
import { validarRegras } from "@/lib/validar-regras";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const esquema = z.object({
  pedido: z.object({
    id: z.string().max(40),
    cliente: esquemaNovoPedido.shape.cliente,
    evento: esquemaNovoPedido.shape.evento,
  }),
  regras: z.unknown().optional(),
  valor: z.number().min(0).max(10_000_000).optional(),
  variacao: z.number().int().min(0).max(1000).optional(),
});

/**
 * Escreve a resposta de um pedido.
 * Com banco: as regras vêm SEMPRE do servidor (a lei gravada pelos donos).
 * Na demonstração: as regras vêm do navegador (onde a demonstração guarda tudo).
 */
export async function POST(req: Request) {
  if (!(await estaLogado())) return NextResponse.json({ erro: "Faça login no painel." }, { status: 401 });
  if (!dentroDoLimite(`ia:${ipDe(req)}`, 40, 10 * 60_000)) {
    return NextResponse.json({ erro: "Muitas mensagens seguidas. Aguarde alguns minutos." }, { status: 429 });
  }
  const lido = esquema.safeParse(await req.json().catch(() => null));
  if (!lido.success) return NextResponse.json({ erro: "Pedido inválido para a IA." }, { status: 400 });

  let regras;
  if (modoDados() === "demo") {
    const v = validarRegras(lido.data.regras);
    if (!v.ok) return NextResponse.json({ erro: v.erro }, { status: 400 });
    regras = v.regras;
  } else {
    regras = await lerRegras();
  }
  const r = await escreverResposta({ pedido: lido.data.pedido, regras, valor: lido.data.valor, variacao: lido.data.variacao });
  return NextResponse.json({ ...r, versaoRegras: regras.versao });
}
