/** Recados entre as seções do site (ex.: o herói pede para o formulário marcar um sabor). */
export interface Preenchimento {
  tipo?: string;
  sabores?: string[];
  pacote?: string;
  convidados?: number;
}

export const EVENTO_PREENCHER = "sr:preencher";

export function preencherOrcamento(p: Preenchimento, rolar = true) {
  window.dispatchEvent(new CustomEvent<Preenchimento>(EVENTO_PREENCHER, { detail: p }));
  if (rolar) document.getElementById("orcamento")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

/** Temas de cor do fundo (um por seção). */
export const TEMAS = {
  creme: { base: "#fbf5ea", c1: "#ffc2cd", c2: "#ffe2a8", c3: "#e9d5f2" },
  baunilha: { base: "#f8eddb", c1: "#ffd98a", c2: "#ffc9d3", c3: "#d6ecd9" },
  morango: { base: "#fde3e8", c1: "#ff9db1", c2: "#ffd2ae", c3: "#f5b5dc" },
  uva: { base: "#2b0e37", c1: "#7b2f87", c2: "#b8336f", c3: "#3a2b8f" },
  maracuja: { base: "#fff0d4", c1: "#ffc24f", c2: "#ff9db1", c3: "#ffe27a" },
  blueice: { base: "#e4effd", c1: "#8fc4ff", c2: "#d0b8ff", c3: "#a2e8df" },
  limao: { base: "#f1f7df", c1: "#cbe77c", c2: "#ffe27a", c3: "#a8e6c4" },
  cacau: { base: "#24150e", c1: "#6b3a22", c2: "#8f2340", c3: "#40261a" },
} as const;

export type Tema = keyof typeof TEMAS;
