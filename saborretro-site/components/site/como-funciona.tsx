"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Check, MessageCircle } from "lucide-react";
import { PASSOS, SITE } from "@/lib/site";
import { TituloAnimado } from "./efeitos";

/** Ilustração de cada passo (pequenas cenas em vidro, sem números inventados). */
function Ilustracao({ k }: { k: number }) {
  if (k === 0)
    return (
      <div className="vidro w-full max-w-[300px] rotate-2 rounded-3xl p-5 text-cacau">
        <p className="rotulo opacity-60">Seu pedido</p>
        <div className="mt-4 grid gap-2">
          {["Casamento", "Sábado à noite", "150 convidados", "Pacote Completo"].map((t, i) => (
            <div key={t} className="flex items-center gap-2 rounded-xl bg-white/60 px-3 py-2 text-sm font-medium">
              <span className="grid size-5 place-items-center rounded-full bg-cacau text-creme">
                <Check className="size-3" strokeWidth={3} />
              </span>
              {t}
              {i === 3 && <span className="ml-auto text-xs opacity-60">opcional</span>}
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-full bg-cacau py-2.5 text-center text-sm font-semibold text-creme">Pedir orçamento</div>
      </div>
    );
  if (k === 1)
    return (
      <div className="w-full max-w-[320px] -rotate-2 rounded-[28px] bg-[#0b141a] p-3 shadow-2xl">
        <div className="flex items-center gap-2 px-2 pb-2 text-white/90">
          <span className="grid size-8 place-items-center rounded-full bg-[#25d366] text-white">
            <MessageCircle className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold">{SITE.marca}</p>
            <p className="text-[11px] text-white/50">online</p>
          </div>
        </div>
        <div className="grid gap-2 rounded-2xl bg-[#efeae2] p-3 text-[13px] leading-snug text-[#111b21]">
          <p className="max-w-[90%] rounded-xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">Oi, Mariana! Que alegria fazer parte do casamento de vocês 💍</p>
          <p className="max-w-[90%] rounded-xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">
            Preparei a sua proposta com <b>valor fechado</b>, o que está incluso e como reservar a data 🍦
          </p>
          <p className="ml-auto max-w-[80%] rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 shadow-sm">Amei! Vamos reservar 😍</p>
        </div>
      </div>
    );
  if (k === 2)
    return (
      <div className="relative aspect-square w-full max-w-[330px]">
        <Image src="/img/carrinho.webp" alt="" fill sizes="330px" className="object-contain drop-shadow-[0_30px_30px_rgb(0_0_0/0.35)]" />
      </div>
    );
  return (
    <div className="flex items-end justify-center gap-1">
      {["morango", "baunilha", "uva", "maracuja"].map((s, i) => (
        <div key={s} className="relative h-[clamp(150px,22vw,250px)] w-[clamp(48px,7vw,80px)]" style={{ transform: `rotate(${(i - 1.5) * 7}deg) translateY(${Math.abs(i - 1.5) * 10}px)` }}>
          <Image src={`/img/cone-${s}-p.webp`} alt="" fill sizes="80px" className="object-contain drop-shadow-[0_18px_18px_rgb(0_0_0/0.25)]" />
        </div>
      ))}
    </div>
  );
}

/** "Como funciona": cartões que se empilham enquanto a pessoa rola. */
export function ComoFunciona() {
  const lista = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = lista.current;
    if (!ol) return;
    const cartas = Array.from(ol.querySelectorAll<HTMLElement>(".pilha__carta"));
    const mq = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    let raf = 0;
    const medir = () => {
      raf = 0;
      cartas.forEach((c, k) => {
        const prox = cartas[k + 1];
        if (!prox || !mq.matches) {
          c.style.setProperty("--sai", "0");
          return;
        }
        const a = c.getBoundingClientRect();
        const b = prox.getBoundingClientRect();
        const sai = Math.min(1, Math.max(0, 1 - (b.top - a.top) / Math.max(1, a.height)));
        c.style.setProperty("--sai", sai.toFixed(3));
      });
    };
    const agendar = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    agendar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="como-funciona" data-tema="morango" className="relative px-4 pt-28 pb-10 sm:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <p className="rotulo text-morango-escuro" data-revelar="">
          Como funciona
        </p>
        <TituloAnimado
          linhas={["Do orçamento", "à última casquinha."]}
          className="mt-4 font-display text-[clamp(42px,6vw,92px)] leading-[0.92] text-cacau uppercase"
        />
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-cacau-2" data-revelar="">
          Simples para você, inesquecível para os convidados. A gente cuida de tudo, do primeiro “oi” até a última casquinha.
        </p>
      </div>

      <ol ref={lista} className="mx-auto mt-16 grid max-w-5xl gap-8">
        {PASSOS.map((p, k) => (
          <li
            key={p.titulo}
            className="pilha__carta overflow-hidden rounded-[36px] shadow-[0_40px_80px_-40px_rgb(60_10_20/0.55)] sm:rounded-[44px]"
            style={{ ["--k" as string]: k, background: p.cor, color: p.tinta }}
          >
            <div className="relative grid min-h-[min(68vh,520px)] items-center gap-8 p-7 sm:p-12 md:grid-cols-[1.1fr_1fr]">
              <div
                className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full opacity-40 blur-3xl"
                style={{ background: "radial-gradient(circle, #ffffff 0%, transparent 70%)" }}
                aria-hidden="true"
              />
              <div className="relative">
                <span className="font-display text-[clamp(72px,11vw,150px)] leading-none opacity-25">{String(k + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 font-display text-[clamp(30px,3.6vw,52px)] leading-[0.98] uppercase">{p.titulo}</h3>
                <p className="mt-4 max-w-md text-[17px] leading-relaxed opacity-85">{p.texto}</p>
              </div>
              <div className="relative flex justify-center">
                <Ilustracao k={k} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
