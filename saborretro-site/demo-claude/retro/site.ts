/**
 * Na prévia retrô, toma o lugar de "@/lib/site": o mesmo conteúdo, só com as cores da paleta retrô.
 * Os textos, ids e funções vêm do arquivo original.
 */
import * as original from "../../lib/site";
import { CORES_EVENTO, CORES_PASSO, CORES_SABOR } from "./paleta";

export * from "../../lib/site";

export const TIPOS_EVENTO = original.TIPOS_EVENTO.map((t) => ({ ...t, cor: CORES_EVENTO[t.id] ?? t.cor }));

export function tipoEvento(id: string) {
  return TIPOS_EVENTO.find((t) => t.id === id) ?? TIPOS_EVENTO[TIPOS_EVENTO.length - 1];
}

export const SABORES = original.SABORES.map((s) => ({ ...s, cor: CORES_SABOR[s.id] ?? s.cor }));

export const PASSOS = original.PASSOS.map((p, i) => ({ ...p, ...CORES_PASSO[i] }));
