/**
 * Na prévia retrô, toma o lugar do "./motor" importado pelo herói: o mesmo motor,
 * recebendo as cores retrô de cada sabor e da abertura.
 */
import { montarHero as montarOriginal, type OpcoesHero } from "../../components/site/hero/motor";
import { INICIO_HEROI, SABORES_HEROI } from "./paleta";

export * from "../../components/site/hero/motor";

export function montarHero(raiz: HTMLElement, opcoes: OpcoesHero) {
  return montarOriginal(raiz, {
    ...opcoes,
    config: { ...opcoes.config, corInicial: INICIO_HEROI },
    sabores: opcoes.sabores.map((s) => ({ ...s, ...SABORES_HEROI[s.id] })),
  });
}
