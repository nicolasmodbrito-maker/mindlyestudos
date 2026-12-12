/** Regras de negócio dos pedidos (usadas tanto no navegador quanto no servidor). */
import * as z from "zod";
import type { AlteracaoPedido, NovoPedido, Pedido, StatusPedido } from "./tipos";
import { novoId, reais, soDigitos } from "./formatar";
import { TIPOS_EVENTO } from "./site";

export const STATUS: Record<StatusPedido, { nome: string; cor: string; fundo: string; descricao: string }> = {
  novo: { nome: "Novo", cor: "#b4235a", fundo: "#ffe1ea", descricao: "Chegou e ainda não foi respondido" },
  em_atendimento: { nome: "Em atendimento", cor: "#9a5b00", fundo: "#fff0cf", descricao: "Vocês já estão conversando" },
  proposta_enviada: { nome: "Proposta enviada", cor: "#1f5fae", fundo: "#e1eeff", descricao: "A proposta foi para o cliente" },
  fechado: { nome: "Fechado", cor: "#1d7a4b", fundo: "#ddf5e7", descricao: "Cliente confirmou" },
  realizado: { nome: "Realizado", cor: "#4b3a8f", fundo: "#ece7ff", descricao: "O evento já aconteceu" },
  perdido: { nome: "Perdido", cor: "#6b625d", fundo: "#eeeae6", descricao: "Não fechou" },
};

export const ORDEM_STATUS: StatusPedido[] = ["novo", "em_atendimento", "proposta_enviada", "fechado", "realizado", "perdido"];

const idsEvento = TIPOS_EVENTO.map((t) => t.id) as [string, ...string[]];

const texto = (max: number) => z.string().trim().max(max);

export const esquemaNovoPedido = z.object({
  cliente: z.object({
    nome: texto(80).min(2, "Conta pra gente o seu nome"),
    whatsapp: z
      .string()
      .transform((v) => soDigitos(v))
      .refine((v) => v.length >= 10 && v.length <= 13, "WhatsApp com DDD, por favor"),
    email: z.union([z.literal(""), z.string().trim().email("E-mail inválido").max(120)]).optional(),
    comoConheceu: texto(60).optional(),
  }),
  evento: z.object({
    tipo: z.enum(idsEvento),
    data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha a data"),
    horario: z.union([z.literal(""), z.string().regex(/^\d{2}:\d{2}$/)]).optional(),
    duracaoHoras: z.coerce.number().min(1).max(12),
    convidados: z.coerce.number().int().min(10, "Mínimo de 10 convidados").max(5000),
    cidade: texto(80).min(2, "Em qual cidade vai ser?"),
    local: texto(120).optional(),
    pacote: texto(40),
    sabores: z.array(texto(30)).max(12),
    observacoes: texto(1000).optional(),
  }),
});

export const esquemaAlteracao = z.object({
  status: z.enum(ORDEM_STATUS as [StatusPedido, ...StatusPedido[]]).optional(),
  nota: texto(1000).optional(),
  resposta: z
    .object({
      texto: z.string().max(6000),
      valor: z.number().min(0).max(10_000_000),
      motor: z.enum(["claude", "local"]),
      geradaEm: z.string(),
      versaoRegras: z.number(),
      ajustado: z.boolean().optional(),
    })
    .optional(),
  valorFechado: z.number().min(0).max(10_000_000).nullable().optional(),
  motivoPerda: texto(300).optional(),
  registrarWhatsapp: z.boolean().optional(),
  evento: esquemaNovoPedido.shape.evento.partial().optional(),
  cliente: esquemaNovoPedido.shape.cliente.partial().optional(),
});

export function criarPedido(dados: NovoPedido, origem: Pedido["origem"] = "site", agora = new Date()): Pedido {
  const iso = agora.toISOString();
  return {
    id: novoId(),
    criadoEm: iso,
    atualizadoEm: iso,
    status: "novo",
    origem,
    cliente: { ...dados.cliente, whatsapp: soDigitos(dados.cliente.whatsapp) },
    evento: { ...dados.evento, sabores: dados.evento.sabores ?? [] },
    historico: [{ em: iso, tipo: "criado", texto: origem === "painel" ? "Pedido cadastrado no painel" : "Pedido recebido pelo site" }],
  };
}

export function aplicarAlteracao(p: Pedido, a: AlteracaoPedido, agora = new Date()): Pedido {
  const iso = agora.toISOString();
  const novo: Pedido = structuredClone(p);
  const log = (tipo: Pedido["historico"][number]["tipo"], texto: string) => novo.historico.push({ em: iso, tipo, texto });

  if (a.evento) {
    novo.evento = { ...novo.evento, ...a.evento };
    log("edicao", "Dados do evento atualizados");
  }
  if (a.cliente) {
    novo.cliente = { ...novo.cliente, ...a.cliente };
    log("edicao", "Dados do cliente atualizados");
  }
  if (a.resposta) {
    const nova = !novo.resposta || novo.resposta.geradaEm !== a.resposta.geradaEm;
    novo.resposta = a.resposta;
    if (nova) log("resposta", `Resposta ${a.resposta.motor === "claude" ? "escrita pelo Claude" : "gerada automaticamente"} (${reais(a.resposta.valor)})`);
  }
  if (a.registrarWhatsapp) {
    log("whatsapp", "Proposta aberta no WhatsApp para envio");
    if (novo.status === "novo" || novo.status === "em_atendimento") {
      novo.status = "proposta_enviada";
      log("status", `Status: ${STATUS.proposta_enviada.nome}`);
    }
  }
  if (a.status && a.status !== novo.status) {
    novo.status = a.status;
    log("status", `Status: ${STATUS[a.status].nome}`);
  }
  if (a.valorFechado !== undefined) {
    if (a.valorFechado === null) delete novo.valorFechado;
    else {
      novo.valorFechado = a.valorFechado;
      log("valor", `Valor fechado: ${reais(a.valorFechado)}`);
    }
  }
  if (a.motivoPerda !== undefined) novo.motivoPerda = a.motivoPerda;
  if (a.nota?.trim()) log("nota", a.nota.trim());

  novo.atualizadoEm = iso;
  return novo;
}

/** Pedidos que ainda pedem uma ação dos donos. */
export function precisaResposta(p: Pedido) {
  return p.status === "novo";
}
