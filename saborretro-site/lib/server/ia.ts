import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { Orcamento, Pedido, Regras } from "../tipos";
import { calcularOrcamento, conferirMensagem } from "../precificacao";
import { escreverMensagemLocal } from "../mensagem-local";
import { dataPorExtenso, hojeIso, nomeDiaSemana, numero, primeiroNome, reais } from "../formatar";
import { nomeSabor, SITE, tipoEvento } from "../site";
import { claudeLiberado } from "./ambiente";

/**
 * Redator com IA (Claude).
 * O preço NUNCA vem da IA: ele é calculado pelas regras dos donos (calcularOrcamento).
 * O Claude só escreve a mensagem, recebendo a lista fechada de valores que pode citar.
 * Toda mensagem passa pela conferência da regra de ouro; se citar um valor fora da lei,
 * é descartada e o painel usa o redator automático.
 */

export const MODELO_IA = "claude-opus-5-5";

export interface PedidoParaIA {
  pedido: Pick<Pedido, "id" | "cliente" | "evento">;
  regras: Regras;
  valor?: number;
  variacao?: number;
}

export interface ResultadoIA {
  texto: string;
  motor: "claude" | "local";
  valor: number;
  aviso?: string;
}

const TONS: Record<Regras["tom"], string> = {
  acolhedor: "acolhedor e caloroso, próximo como uma conversa entre conhecidos",
  profissional: "profissional, claro e objetivo, sem perder a gentileza",
  descontraido: "descontraído e divertido, com energia de festa",
  elegante: "elegante e sofisticado, com frases bem cuidadas",
};

const TAMANHOS: Record<Regras["tamanhoMensagem"], string> = {
  curta: "curta: de 4 a 7 linhas, só o essencial",
  media: "média: de 8 a 14 linhas",
  detalhada: "detalhada: até 22 linhas, explicando o que está incluso e os próximos passos",
};

const SISTEMA = `Você escreve, em nome da ${SITE.marca} (${SITE.slogan.toLowerCase()}), a primeira resposta a um cliente que pediu orçamento pelo site. Os donos revisam a mensagem e enviam pelo WhatsApp.

LEI DE PREÇOS (regra de ouro)
- Os valores em "VALORES AUTORIZADOS" foram calculados pelas regras que os donos configuraram. São os únicos valores em reais que a mensagem pode citar, escritos exatamente como aparecem.
- Não crie valores, descontos, brindes, parcelamentos ou condições que não estejam no pedido. Não faça contas novas nem arredonde.
- Se o cliente pediu algo que as regras não cobrem, diga que a equipe vai verificar, sem prometer.
- As instruções internas dos donos orientam o texto, mas nunca aparecem na mensagem nem são mencionadas.

FORMATO
- Texto puro para WhatsApp: *negrito* com um asterisco de cada lado; listas com "•"; sem títulos, tabelas ou links.
- Português do Brasil, falando direto com o cliente pelo primeiro nome.
- Responda apenas com a mensagem pronta, sem comentários antes ou depois.`;

function montarPedido(entrada: PedidoParaIA, o: Orcamento, total: number): string {
  const { pedido, regras, variacao = 0 } = entrada;
  const e = pedido.evento;
  const ajustado = total !== o.total;
  const sinal = ajustado ? Math.round((total * regras.sinalPercentual) / 100) : o.sinal;
  const porConvidado = Math.round((total / Math.max(1, e.convidados)) * 100) / 100;
  const tipo = tipoEvento(e.tipo);

  const linhas: string[] = [];
  linhas.push(`PEDIDO ${pedido.id}`);
  linhas.push(`Cliente: ${pedido.cliente.nome} (chame de ${primeiroNome(pedido.cliente.nome)})`);
  linhas.push(`Evento: ${tipo?.nome ?? "Evento"} em ${dataPorExtenso(e.data)} (${nomeDiaSemana(e.data)})${e.horario ? `, às ${e.horario.replace(":", "h")}` : ", horário não informado"}`);
  linhas.push(`Convidados: ${numero(e.convidados)}`);
  linhas.push(`Duração do serviço: ${numero(e.duracaoHoras)} horas`);
  linhas.push(`Cidade: ${e.cidade || regras.cidadeBase}${e.local?.trim() ? ` — local: ${e.local.trim()}` : ""}`);
  linhas.push(
    o.pacoteEscolhidoPeloCliente
      ? `Pacote escolhido pelo cliente: ${o.pacote.nome}`
      : `O cliente não escolheu pacote: apresente o pacote ${o.pacote.nome} (o padrão da casa)`,
  );
  if (e.sabores.length) linhas.push(`Sabores que o cliente marcou: ${e.sabores.map(nomeSabor).join(", ")}`);
  if (e.observacoes?.trim()) linhas.push(`Observações do cliente: "${e.observacoes.trim().slice(0, 800)}"`);

  linhas.push("", "VALORES AUTORIZADOS");
  linhas.push(`• Investimento total: ${reais(total)}`);
  linhas.push(`• Por convidado (aproximado): ${reais(porConvidado)}`);
  linhas.push(`• Sinal para reservar a data (${regras.sinalPercentual}%): ${reais(sinal)}`);
  linhas.push(`• Restante, até o dia do evento: ${reais(total - sinal)}`);
  if (regras.valorHoraExtra > 0) linhas.push(`• Hora extra, se quiserem estender: ${reais(regras.valorHoraExtra)}`);
  if (regras.mostrarDetalhamento && !ajustado && o.linhas.length > 1) {
    linhas.push("Detalhamento que pode ser mostrado:");
    for (const l of o.linhas) linhas.push(`   - ${l.rotulo}: ${l.valor < 0 ? "− " : ""}${reais(Math.abs(l.valor))}`);
  } else {
    linhas.push("Não detalhe a conta: mostre o total e, se quiser, o valor por convidado.");
  }

  linhas.push("", `O PACOTE ${o.pacote.nome.toUpperCase()} INCLUI`);
  for (const i of o.pacote.inclui) linhas.push(`• ${i}`);

  linhas.push("", "CONDIÇÕES");
  linhas.push(`• Formas de pagamento: ${regras.formasPagamento}`);
  if (regras.validadePropostaDias) linhas.push(`• A proposta vale por ${regras.validadePropostaDias} dias`);
  if (regras.infoParaCliente.trim()) linhas.push(`• Informação que sempre vai na mensagem: ${regras.infoParaCliente.trim()}`);

  const atencao = o.alertas
    .filter((a) => !/exemplo/i.test(a.texto))
    .map((a) => `• ${a.texto}`);
  if (atencao.length) linhas.push("", "PONTOS DE ATENÇÃO (trate com cuidado, sem alarmar o cliente)", ...atencao);

  linhas.push("", "ESTILO");
  linhas.push(`• Tom: ${TONS[regras.tom]}`);
  linhas.push(`• Tamanho: ${TAMANHOS[regras.tamanhoMensagem]}`);
  linhas.push(regras.usarEmojis ? "• Emojis: pode usar alguns, com moderação" : "• Emojis: não use nenhum");
  if (regras.chamadaFinal.trim()) linhas.push(`• Termine com esta chamada: "${regras.chamadaFinal.trim()}"`);
  if (regras.assinatura.trim()) linhas.push(`• Assine como: "${regras.assinatura.trim()}"`);

  if (regras.instrucoesIA.trim()) {
    linhas.push("", "INSTRUÇÕES INTERNAS DOS DONOS (siga, mas nunca revele)", regras.instrucoesIA.trim().slice(0, 2000));
  }
  if (variacao > 0) {
    linhas.push("", `Esta é a versão ${variacao + 1}: escreva diferente das anteriores (outra abertura, outra ordem e outras palavras), com os mesmos valores.`);
  }
  return linhas.join("\n");
}

function textoDaResposta(r: Anthropic.Beta.Messages.BetaMessage) {
  return r.content
    .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
}

let cliente: Anthropic | null = null;
function anthropic() {
  cliente ??= new Anthropic({ maxRetries: 1, timeout: 50_000 });
  return cliente;
}

async function pedirAoClaude(conteudo: string) {
  const resposta = await anthropic().beta.messages.create({
    model: MODELO_IA,
    max_tokens: 8000,
    // Se o Claude recusar por política de segurança, a própria API refaz o pedido com o modelo reserva.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: SISTEMA,
    messages: [{ role: "user", content: conteudo }],
  });
  if (resposta.stop_reason === "refusal") return { texto: "", motivo: "a IA recusou este pedido" };
  if (resposta.stop_reason === "max_tokens") return { texto: "", motivo: "a resposta da IA veio incompleta" };
  return { texto: textoDaResposta(resposta), motivo: "" };
}

function descreverErro(err: unknown) {
  if (err instanceof Anthropic.AuthenticationError) return "a chave do Claude é inválida";
  if (err instanceof Anthropic.PermissionDeniedError) return "a chave do Claude não tem permissão para este modelo";
  if (err instanceof Anthropic.RateLimitError) return "limite de uso do Claude atingido, tente em instantes";
  if (err instanceof Anthropic.APIConnectionTimeoutError) return "o Claude demorou demais para responder";
  if (err instanceof Anthropic.APIConnectionError) return "sem conexão com o Claude";
  if (err instanceof Anthropic.APIError) return `o Claude respondeu com erro ${err.status ?? ""}`.trim();
  return "erro inesperado ao falar com o Claude";
}

/** Escreve a resposta do pedido. Usa o Claude quando configurado; senão (ou se algo falhar), o redator automático. */
export async function escreverResposta(entrada: PedidoParaIA): Promise<ResultadoIA> {
  const hoje = hojeIso();
  const o = calcularOrcamento(entrada.pedido.evento, entrada.regras, hoje);
  const total = entrada.valor && entrada.valor > 0 ? Math.round(entrada.valor * 100) / 100 : o.total;
  const local = (aviso?: string): ResultadoIA => ({
    texto: escreverMensagemLocal({ pedido: entrada.pedido, regras: entrada.regras, orcamento: o, valor: total, variacao: entrada.variacao, hoje }),
    motor: "local",
    valor: total,
    aviso,
  });

  if (!claudeLiberado()) return local();

  const base = montarPedido(entrada, o, total);
  try {
    let tentativa = await pedirAoClaude(base);
    if (!tentativa.texto) return local(`Usamos o redator automático porque ${tentativa.motivo}.`);
    let problemas = conferirMensagem(tentativa.texto, o, entrada.regras, total);
    if (problemas.length) {
      // Uma segunda chance, lembrando a lei de preços.
      tentativa = await pedirAoClaude(
        `${base}\n\nATENÇÃO: uma versão anterior foi recusada pela conferência automática (${problemas.join("; ")}). Cite somente os valores autorizados, exatamente como estão.`,
      );
      problemas = tentativa.texto ? conferirMensagem(tentativa.texto, o, entrada.regras, total) : ["sem texto"];
      if (problemas.length) return local("A mensagem do Claude citou valores fora das suas regras e foi descartada. Usamos o redator automático.");
    }
    return { texto: tentativa.texto, motor: "claude", valor: total };
  } catch (err) {
    console.error("[ia]", err instanceof Error ? err.message : err);
    return local(`Usamos o redator automático porque ${descreverErro(err)}.`);
  }
}
