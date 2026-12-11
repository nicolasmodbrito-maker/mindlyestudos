"use client";

import { useEffect } from "react";
import { TEMAS, type Tema } from "@/lib/cliente/pagina";

/**
 * Efeitos globais da página:
 * - fundo que muda de cor conforme a seção que está no meio da tela (data-tema);
 * - elementos que entram com animação ao rolar (data-revelar / data-titulo).
 */
export function EfeitosDaPagina() {
  useEffect(() => {
    (window as unknown as { __srAnim: boolean }).__srAnim = true;
    const html = document.documentElement;

    const aplicarTema = (t: Tema) => {
      const c = TEMAS[t] ?? TEMAS.creme;
      html.style.setProperty("--amb-base", c.base);
      html.style.setProperty("--amb-1", c.c1);
      html.style.setProperty("--amb-2", c.c2);
      html.style.setProperty("--amb-3", c.c3);
      html.dataset.tema = t;
    };

    const temas = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) aplicarTema((e.target as HTMLElement).dataset.tema as Tema);
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-tema]").forEach((el) => temas.observe(el));

    const revelar = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-dentro");
          revelar.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    document.querySelectorAll("[data-revelar], [data-titulo]").forEach((el) => revelar.observe(el));

    return () => {
      temas.disconnect();
      revelar.disconnect();
    };
  }, []);

  return (
    <div className="ambiente" aria-hidden="true">
      <div className="ambiente__bolha ambiente__bolha--1" />
      <div className="ambiente__bolha ambiente__bolha--2" />
      <div className="ambiente__bolha ambiente__bolha--3" />
      <div className="ambiente__grao" />
    </div>
  );
}

/** Título com linhas que sobem de dentro de uma máscara. */
export function TituloAnimado({ linhas, className, como: Tag = "h2" }: { linhas: string[]; className?: string; como?: "h1" | "h2" | "h3" }) {
  return (
    <Tag className={className} data-titulo="">
      {linhas.map((l, i) => (
        <span key={i} className="linha-mascara" style={{ ["--i" as string]: i }}>
          <span>{l}</span>
        </span>
      ))}
    </Tag>
  );
}
