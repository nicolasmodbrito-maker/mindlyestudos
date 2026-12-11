"use client";

import { useEffect, useRef } from "react";
import { montarHero, type ConfigHero, type SaborHero } from "./motor";
import { preencherOrcamento } from "@/lib/cliente/pagina";
import { SITE } from "@/lib/site";

/** Os 4 sabores do herói (as fotos são as casquinhas reais, recortadas). */
const SABORES_HERO: SaborHero[] = [
  {
    id: "morango",
    nome: "Morango",
    palavra1: "MORAN",
    palavra2: "GO",
    fundo: "#e9687f",
    fundo2: "#ffb8c5",
    corPalavras: "rgba(255, 226, 233, .46)",
    corTexto: "#3a0716",
    raios: true,
    selo: "-6°",
    olho: "Morango",
    titulo: ["Rosa que", "derrete."],
    descricao: "<b>Morango cremoso, servido na hora.</b> Sai da máquina do carrinho direto para a casquinha crocante, geladinho do jeito certo.",
    detalhes: ["Sorvete expresso", "À vontade", "Casquinha crocante"],
    botao: { texto: "Quero no meu evento", link: "#orcamento" },
    imagem: "/img/cone-morango.webp",
    ingredientes: ["morango", "granulado", "casquinha", "morango", { tipo: "gota", cor: "#f27d93" }],
  },
  {
    id: "baunilha",
    nome: "Baunilha",
    palavra1: "BAUNI",
    palavra2: "LHA",
    fundo: "#e2b66e",
    fundo2: "#fbe2b4",
    corPalavras: "rgba(255, 246, 226, .5)",
    corTexto: "#2b1906",
    selo: "-5°",
    olho: "Baunilha",
    titulo: ["Clássico que", "nunca falha."],
    descricao: "<b>Baunilha suave e cremosa.</b> O sabor que agrada do vovô à criançada, perfeito para festas grandes e casamentos.",
    detalhes: ["Sorvete expresso", "Agrada todo mundo", "Combina com tudo"],
    botao: { texto: "Quero no meu evento", link: "#orcamento" },
    imagem: "/img/cone-baunilha.webp",
    inclinacao: -5,
    ingredientes: ["baunilha", "fava", "casquinha", "baunilha", { tipo: "gota", cor: "#f1dba6" }],
  },
  {
    id: "uva",
    nome: "Uva",
    palavra1: "UVA",
    palavra2: "ROXA",
    fundo: "#4a1d5c",
    fundo2: "#8d4aa6",
    corPalavras: "rgba(214, 160, 236, .30)",
    corTexto: "#fdf0ff",
    raios: true,
    selo: "-7°",
    olho: "Uva",
    titulo: ["Roxo de", "festa."],
    descricao: "<b>Uva intensa e refrescante.</b> Cor vibrante, sabor marcante e aquela foto linda para o Instagram dos convidados.",
    detalhes: ["Sorvete expresso", "Cor de verdade", "Favorito das fotos"],
    botao: { texto: "Quero no meu evento", link: "#orcamento" },
    imagem: "/img/cone-uva.webp",
    ingredientes: ["uva", { tipo: "folha", cor: "#5c9a3c" }, "uva", { tipo: "granulado", cor: "#d98cff" }, { tipo: "gota", cor: "#8b3a7c" }],
  },
  {
    id: "maracuja",
    nome: "Maracujá",
    palavra1: "MARA",
    palavra2: "CUJÁ",
    fundo: "#f39a2e",
    fundo2: "#ffd57e",
    corPalavras: "rgba(255, 243, 214, .5)",
    corTexto: "#341903",
    selo: "-6°",
    olho: "Maracujá",
    titulo: ["Azedinho", "do bem."],
    descricao: "<b>Maracujá doce na medida.</b> Com aquele toque azedinho que refresca qualquer festa de verão.",
    detalhes: ["Sorvete expresso", "Refrescante", "Sucesso no calor"],
    botao: { texto: "Quero no meu evento", link: "#orcamento" },
    imagem: "/img/cone-maracuja.webp",
    inclinacao: 7,
    ingredientes: ["maracuja", { tipo: "folha", cor: "#4f9b3b" }, "maracuja", "flor", { tipo: "gota", cor: "#f6c24a" }],
  },
];

const CONFIG: ConfigHero = {
  marca: SITE.marca,
  encaixarNaRolagem: true,
  corInicial: "#fbf5ea",
  textoSelo: "SERVIDO NA HORA • DIRETO DO CARRINHO • ",
  dicaRolagem: "Role para trocar o sabor",
  palavraSabor: "Sabor",
  granulado: true,
  inclinacaoSorvete: 6,
  tempos: { onda: 1050, palavras: 620, palavrasDur: 1150, sorvete: 700, sorveteDur: 1200, ingredientes: 800, ingredientesDur: 1450, texto: 880 },
};

const MENU = [
  { texto: "O carrinho", link: "#carrinho" },
  { texto: "Eventos", link: "#eventos" },
  { texto: "Pacotes", link: "#pacotes" },
  { texto: "Dúvidas", link: "#duvidas" },
];

export function HeroSabores() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const raiz = ref.current;
    if (!raiz) return;
    return montarHero(raiz, {
      config: CONFIG,
      sabores: SABORES_HERO,
      aoEscolherSabor: (id) => preencherOrcamento({ sabores: [id] }, false),
    });
  }, []);

  return (
    <section ref={ref} className="hs" id="inicio" aria-label="Nossos sabores">
      <h1 className="sr-only">
        {SITE.marca}: carrinho de sorvete retrô para casamentos, aniversários e eventos em {SITE.cidade}
      </h1>
      <div className="hero__palco">
        <div className="abertura" aria-hidden="true">
          <div>
            <p className="abertura__marca">{SITE.marca}</p>
            <p className="abertura__sub">Carrinho de sorvete para eventos</p>
          </div>
        </div>
        <div className="cenas" />
        <canvas className="liquido" aria-hidden="true" />
        <div className="grao" aria-hidden="true" />

        <header className="topo">
          <a className="topo__logo" href="#inicio" aria-label={`${SITE.marca}, início`}>
            {SITE.marca}
          </a>
          <nav className="topo__menu" aria-label="Menu principal">
            {MENU.map((m) => (
              <a key={m.link} href={m.link}>
                {m.texto}
              </a>
            ))}
          </nav>
          <a className="pilula" href="#orcamento">
            Pedir orçamento
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </header>

        <div className="ui">
          <div className="textos" />
          <div className="selo" aria-hidden="true">
            <div className="selo__miolo">
              <svg className="selo__anel" viewBox="0 0 200 200">
                <defs>
                  <path id="selo-caminho" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
                </defs>
                <text>
                  <textPath href="#selo-caminho" textLength="500" lengthAdjust="spacing" />
                </text>
              </svg>
              <div className="selo__valor" />
            </div>
          </div>
          <nav className="indice" aria-label="Escolher sabor" />
          <div className="contador" aria-hidden="true">
            <span className="contador__num">
              <span className="contador__atual">01</span>
            </span>
            <span className="contador__barra-wrap">
              <span className="contador__barra" />
              <span className="contador__progresso" />
            </span>
            <span className="contador__num">
              <span className="contador__total" />
            </span>
            <span className="contador__dica" />
          </div>
        </div>
      </div>
    </section>
  );
}
