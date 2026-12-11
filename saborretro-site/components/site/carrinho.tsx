"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DESTAQUES_CARRINHO, SABORES } from "@/lib/site";
import { cn } from "@/lib/cn";
import { TituloAnimado } from "./efeitos";

/**
 * "O carrinho": no computador, a foto fica parada na tela enquanto a pessoa rola
 * e os destaques acendem um por um (cartões de vidro por cima da foto).
 * No celular vira uma lista simples, sem efeito preso à rolagem.
 */
export function SecaoCarrinho() {
  const secao = useRef<HTMLElement>(null);
  const [ativo, setAtivo] = useState(0);

  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    const medir = () => {
      raf = 0;
      if (!mq.matches) return;
      const r = el.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / total));
      el.style.setProperty("--p", p.toFixed(3));
      setAtivo(Math.min(DESTAQUES_CARRINHO.length - 1, Math.floor(p * DESTAQUES_CARRINHO.length * 0.999)));
    };
    const agendar = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    agendar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    mq.addEventListener("change", agendar);
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      mq.removeEventListener("change", agendar);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={secao} id="carrinho" data-tema="baunilha" className="relative lg:h-[330vh]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-24 sm:px-8 lg:sticky lg:top-0 lg:h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:pt-20 lg:pb-4">
        <div className="relative z-10">
          <p className="rotulo text-madeira-2" data-revelar="">
            O carrinho
          </p>
          <TituloAnimado
            linhas={["Um carrinho que", "vira a atração", "da festa."]}
            className="mt-4 font-display text-[clamp(40px,4.4vw,72px)] leading-[0.94] tracking-tight text-cacau uppercase"
          />
          <p className="mt-5 max-w-md text-[16.5px] leading-relaxed text-cacau-2" data-revelar="" style={{ ["--atraso" as string]: 120 }}>
            Bicicleta retrô, guarda-sol, neon e uma máquina de sorvete expresso servindo casquinhas cremosas na hora. Os convidados fazem fila, tiram
            foto e voltam para repetir.
          </p>

          {/* Lista dos destaques: no computador acompanha a rolagem */}
          <ol className="mt-6 hidden max-w-md gap-0.5 lg:grid">
            {DESTAQUES_CARRINHO.map((d, i) => (
              <li
                key={d.titulo}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-1.5 text-[15px] transition-all duration-500",
                  i === ativo ? "vidro font-semibold text-cacau" : "text-cacau-3",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors duration-500",
                    i <= ativo ? "bg-cacau text-creme" : "bg-cacau/10 text-cacau-2",
                  )}
                >
                  {i + 1}
                </span>
                {d.titulo}
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-wrap gap-2" data-revelar="" style={{ ["--atraso" as string]: 200 }}>
            {SABORES.filter((s) => s.id !== "baunilha").map((s) => (
              <span key={s.id} className="vidro inline-flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-sm font-medium text-cacau">
                <span className="size-5 rounded-full shadow-inner" style={{ background: s.cor }} />
                {s.nome}
              </span>
            ))}
          </div>
        </div>

        {/* Foto com os pontos e os cartões de vidro */}
        <div className="relative">
          <div
            className="pointer-events-none absolute top-1/2 left-1/2 -z-0 aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80 blur-2xl"
            style={{ background: "radial-gradient(circle, #fff6dd 0%, #ffd98a55 45%, transparent 70%)" }}
            aria-hidden="true"
          />
          <div data-revelar="zoom">
          <div className="relative mx-auto aspect-[1600/1616] w-full max-w-[min(100%,78vh)] origin-bottom transition-transform duration-300 lg:[transform:scale(calc(0.9+min(var(--p,0),0.2)*0.5))_rotate(calc(-2deg+min(var(--p,0),0.2)*10deg))]">
            <Image
              src="/img/carrinho.webp"
              alt="Carrinho de sorvete retrô Sabor Retrô: bicicleta creme com cesta de flores, guarda-sol, máquina de sorvete expresso, seis garrafas de sabores e letreiro neon"
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-contain drop-shadow-[0_40px_40px_rgb(60_30_10/0.28)]"
            />
            {DESTAQUES_CARRINHO.map((d, i) => (
              <div key={d.titulo} className="absolute" style={{ left: `${d.x}%`, top: `${d.y}%` }}>
                <span
                  className={cn(
                    "absolute -top-4 -left-4 grid size-8 place-items-center rounded-full bg-cacau text-xs font-bold text-creme ring-4 ring-white/70 transition-all duration-500",
                    "lg:scale-0 lg:opacity-0",
                    i <= ativo && "lg:scale-100 lg:opacity-100",
                  )}
                >
                  {i + 1}
                  {i === ativo && <span className="absolute inset-0 -z-10 hidden animate-ping rounded-full bg-neon/60 lg:block" />}
                </span>
                {/* cartão (só no computador; no celular a lista fica embaixo) */}
                <div
                  className={cn(
                    "vidro absolute top-0 hidden w-[min(270px,34vw)] -translate-y-1/2 rounded-2xl p-4 text-cacau transition-all duration-500 lg:block",
                    d.lado === "esquerda" ? "right-7" : "left-7",
                    i === ativo ? "translate-x-0 opacity-100" : cn("pointer-events-none opacity-0", d.lado === "esquerda" ? "translate-x-3" : "-translate-x-3"),
                  )}
                >
                  <p className="text-[15px] leading-tight font-bold">{d.titulo}</p>
                  <p className="mt-1.5 text-[13.5px] leading-snug text-cacau-2">{d.texto}</p>
                </div>
              </div>
            ))}
          </div>
          </div>

          {/* Celular / tablet: lista dos destaques */}
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:hidden">
            {DESTAQUES_CARRINHO.map((d, i) => (
              <li key={d.titulo} className="vidro flex gap-3 rounded-2xl p-4" data-revelar="" style={{ ["--atraso" as string]: i * 70 }}>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-cacau text-xs font-bold text-creme">{i + 1}</span>
                <div>
                  <p className="font-bold text-cacau">{d.titulo}</p>
                  <p className="mt-1 text-sm leading-snug text-cacau-2">{d.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
