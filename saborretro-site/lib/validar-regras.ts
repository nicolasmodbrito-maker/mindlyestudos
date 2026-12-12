import * as z from "zod";
import type { Regras } from "./tipos";
import { completarRegras } from "./regras-padrao";

const pct = z.number().min(-90).max(500);
const dinheiro = z.number().min(0).max(10_000_000);
const t = (max: number) => z.string().max(max);

export const esquemaRegras = z.object({
  versao: z.number().int().min(0),
  configurado: z.boolean(),
  atualizadoEm: z.string().nullable(),
  faixas: z.array(z.object({ ate: z.number().int().min(1).max(100000), valor: dinheiro })).min(1).max(20),
  valorPorPessoaExtra: dinheiro,
  valorMinimo: dinheiro,
  arredondarPara: z.number().min(0).max(1000),
  ajustesEvento: z.record(z.string(), pct),
  eventosAtendidos: z.record(z.string(), z.boolean()),
  pacotes: z
    .array(z.object({ id: t(40).min(1), nome: t(40).min(1), ajuste: pct, descricao: t(200), inclui: z.array(t(120)).max(12) }))
    .min(1)
    .max(6),
  pacotePadrao: t(40),
  mostrarPrecosNoSite: z.boolean(),
  horasIncluidas: z.number().min(1).max(24),
  valorHoraExtra: dinheiro,
  cidadeBase: t(80),
  cidadesSemTaxa: z.array(t(80)).max(40),
  taxasCidades: z.array(z.object({ cidade: t(80), valor: dinheiro })).max(60),
  taxaDeslocamentoPadrao: dinheiro,
  acrescimoFimDeSemana: pct,
  descontoDiaDeSemana: z.number().min(0).max(90),
  mesesAltaTemporada: z.array(z.number().int().min(1).max(12)).max(12),
  acrescimoAltaTemporada: pct,
  antecedenciaMinimaDias: z.number().int().min(0).max(365),
  maxConvidados: z.number().int().min(1).max(100000),
  sinalPercentual: z.number().min(0).max(100),
  validadePropostaDias: z.number().int().min(0).max(365),
  formasPagamento: t(200),
  infoParaCliente: t(600),
  instrucoesIA: t(1500),
  tom: z.enum(["acolhedor", "profissional", "descontraido", "elegante"]),
  usarEmojis: z.boolean(),
  tamanhoMensagem: z.enum(["curta", "media", "detalhada"]),
  mostrarDetalhamento: z.boolean(),
  assinatura: t(80),
  chamadaFinal: t(200),
});

export function validarRegras(entrada: unknown): { ok: true; regras: Regras } | { ok: false; erro: string } {
  const r = esquemaRegras.safeParse(entrada);
  if (!r.success) {
    const i = r.error.issues[0];
    return { ok: false, erro: `Regra inválida em “${i.path.join(".")}”: ${i.message}` };
  }
  return { ok: true, regras: completarRegras(r.data) };
}
