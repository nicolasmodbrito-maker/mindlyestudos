/**
 * Na prévia retrô, toma o lugar de "@/lib/pedidos": as mesmas regras, só com as cores
 * de status em tons retrô (cada status continua com uma cor diferente).
 */
import * as original from "../../lib/pedidos";

export * from "../../lib/pedidos";

const CORES: Record<string, { cor: string; fundo: string }> = {
  novo: { cor: "#8a4129", fundo: "#f3dccd" },
  em_atendimento: { cor: "#8a5a10", fundo: "#f5e5c3" },
  proposta_enviada: { cor: "#46646e", fundo: "#e2e8e4" },
  fechado: { cor: "#4f6b2f", fundo: "#e5ebd5" },
  realizado: { cor: "#6b4a66", fundo: "#ece1e5" },
};

export const STATUS = Object.fromEntries(
  Object.entries(original.STATUS).map(([id, s]) => [id, { ...s, ...CORES[id] }]),
) as typeof original.STATUS;
