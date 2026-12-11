/** O que o site público pode saber das regras (nunca as instruções internas nem a tabela completa se os preços estiverem ocultos). */
import type { PrecosPublicos, Regras } from "./tipos";
import { precosPublicos } from "./precificacao";

export interface DadosPublicos {
  precos: PrecosPublicos;
  eventosAtendidos: Record<string, boolean>;
  pacotes: { id: string; nome: string }[];
  pacotePadrao: string;
  horasIncluidas: number;
  maxConvidados: number;
  antecedenciaMinimaDias: number;
  cidades: string[];
}

export function dadosPublicos(regras: Regras): DadosPublicos {
  return {
    precos: precosPublicos(regras),
    eventosAtendidos: regras.eventosAtendidos,
    pacotes: regras.pacotes.map((p) => ({ id: p.id, nome: p.nome })),
    pacotePadrao: regras.pacotePadrao,
    horasIncluidas: regras.horasIncluidas,
    maxConvidados: regras.maxConvidados,
    antecedenciaMinimaDias: regras.antecedenciaMinimaDias,
    cidades: Array.from(new Set([regras.cidadeBase, ...regras.cidadesSemTaxa, ...regras.taxasCidades.map((t) => t.cidade)].map((c) => c.trim()).filter(Boolean))),
  };
}
