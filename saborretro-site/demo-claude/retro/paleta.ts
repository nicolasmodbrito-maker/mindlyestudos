/**
 * Paleta da prévia "cores retrô": bege como cor principal, marrom em alguns momentos,
 * caramelo e mostarda como detalhes. Só a prévia retrô usa esta pasta
 * (npm run demo:claude:retro); o site e a prévia original continuam com as cores de antes.
 */
import type { SaborHero } from "../../components/site/hero/motor";

/** Fundo da abertura do herói, antes do primeiro sabor. */
export const INICIO_HEROI = "#f2e6d0";

/** Cores de cada sabor no herói. As fotos das casquinhas continuam as mesmas. */
export const SABORES_HEROI: Record<string, Pick<SaborHero, "fundo" | "fundo2" | "corPalavras" | "corTexto">> = {
  morango: { fundo: "#d9a38c", fundo2: "#f2d9c8", corPalavras: "rgba(255, 241, 230, .5)", corTexto: "#3a1a10" },
  baunilha: { fundo: "#dcc192", fundo2: "#f5e6c6", corPalavras: "rgba(255, 249, 234, .55)", corTexto: "#33200e" },
  uva: { fundo: "#4a2c25", fundo2: "#7c5040", corPalavras: "rgba(240, 214, 196, .26)", corTexto: "#f6e9d6" },
  maracuja: { fundo: "#d3a24f", fundo2: "#f0d7a0", corPalavras: "rgba(255, 245, 222, .5)", corTexto: "#331e08" },
};

/** Fundo que muda conforme a seção (mesmas chaves de TEMAS em lib/cliente/pagina.ts). */
export const TEMAS_RETRO = {
  creme: { base: "#f2e6d0", c1: "#e7ceb0", c2: "#ecdab8", c3: "#e0cab0" },
  baunilha: { base: "#efe0c3", c1: "#e3c48e", c2: "#e9ceb6", c3: "#dbd0ab" },
  morango: { base: "#f0ddcf", c1: "#e1b29e", c2: "#ead0b2", c3: "#dcb8a9" },
  uva: { base: "#3b251b", c1: "#6c4430", c2: "#7d4b3c", c3: "#4e3326" },
  maracuja: { base: "#efdebb", c1: "#dfb464", c2: "#e5c3a7", c3: "#e7ce8f" },
  blueice: { base: "#ebdfca", c1: "#d8c4a1", c2: "#cdb69b", c3: "#e3d3b3" },
  limao: { base: "#ece2c5", c1: "#d3ca93", c2: "#e5cd97", c3: "#d3cdab" },
  cacau: { base: "#2b1a12", c1: "#5b3a26", c2: "#6f4331", c3: "#3e2719" },
} as const;

/** Cor do ícone de cada tipo de festa. */
export const CORES_EVENTO: Record<string, string> = {
  casamento: "#b45a48",
  infantil: "#c9813b",
  quinze: "#8a5866",
  corporativo: "#5e7c80",
  cha: "#7d9470",
  formatura: "#b8923a",
  outro: "#7a6656",
};

/** Bolinha de cor de cada sabor no formulário e no painel. */
export const CORES_SABOR: Record<string, string> = {
  baunilha: "#efdfba",
  morango: "#d48c84",
  uva: "#7b4a5a",
  maracuja: "#dcb04e",
  manga: "#d48a3c",
  blueice: "#7d9fae",
  limao: "#a3ad63",
};

/** Cartões do "Como funciona", na ordem dos passos. */
export const CORES_PASSO = [
  { cor: "#dcae98", tinta: "#3a1a10" },
  { cor: "#efe1c4", tinta: "#33210e" },
  { cor: "#4f3126", tinta: "#f6e9d6" },
  { cor: "#d6a854", tinta: "#33200a" },
];
