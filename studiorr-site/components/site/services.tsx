"use client";

import * as React from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, CalendarHeart } from "lucide-react";
import { BookButton } from "./booking";
import { WhatsAppIcon } from "./icons";
import { whatsappLink } from "@/lib/business";
import { prefersReducedMotion } from "./motion";

type Category = {
  n: string;
  name: string;
  lead: string;
  items: string[];
  image?: string;
  alt?: string;
  book: string;
  tone: string;
};

const CATEGORIES: Category[] = [
  {
    n: "01",
    name: "Unhas & Alongamentos",
    lead: "Do clássico ao alongamento perfeito: técnica, durabilidade e um acabamento que dura semanas.",
    items: [
      "Alongamento em gel",
      "Manutenção de alongamento (a cada 15 a 20 dias)",
      "Esmaltação em gel",
      "Unhas decoradas e nail art",
      "Manicure e pedicure",
    ],
    image: "/images/nails-glitter.webp",
    alt: "Unhas alongadas com francesinha e glitter",
    book: "Unhas & Alongamentos",
    tone: "#f3e4da",
  },
  {
    n: "02",
    name: "Sobrancelhas",
    lead: "Um olhar emoldurado na medida certa, com design pensado para o formato do seu rosto.",
    items: ["Design personalizado", "Brow lamination", "Henna"],
    image: "/images/brow-henna.webp",
    alt: "Aplicação de henna na sobrancelha",
    book: "Sobrancelhas",
    tone: "#efe0d3",
  },
  {
    n: "03",
    name: "Estética Facial & Cabelos",
    lead: "Pele renovada e produção completa para os seus momentos mais especiais.",
    items: [
      "Limpeza de pele profissional",
      "Protocolos de skincare",
      "Preparação pré-evento",
      "Maquiagem profissional",
      "Alongamento de cílios",
      "Corte de cabelo e penteados",
    ],
    image: "/images/skin-facial.webp",
    alt: "Cliente relaxando com máscara facial",
    book: "Estética Facial & Cabelos",
    tone: "#ecdcd0",
  },
  {
    n: "04",
    name: "Bem-estar",
    lead: "Uma pausa só sua: os pés agradecem e a mente desacelera.",
    items: [
      "Spa dos pés",
      "Reflexologia podal",
      "Ozonioterapia para mãos e pés",
      "Velaterapia com óleo de cupuaçu",
      "Massagem relaxante",
    ],
    image: "/images/spa-scrub.webp",
    alt: "Esfoliação corporal no spa",
    book: "Bem-estar",
    tone: "#e9d8cb",
  },
  {
    n: "05",
    name: "Depilação",
    lead: "Pele lisinha com cuidado e higiene. Conte quais áreas você quer na hora de agendar.",
    items: ["Depilação com cera", "Áreas sob consulta"],
    book: "Depilação",
    tone: "#e6d3c5",
  },
];

/** Cartões que "empilham" ao rolar (sticky + leve recuo do cartão de trás). */
export function Services() {
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const list = listRef.current;
    if (!list || prefersReducedMotion()) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]");
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: next,
            start: "top bottom",
            end: "top 18%",
            scrub: true,
          },
        });
        tl.to(card.firstElementChild, { scale: 0.92, yPercent: -4, ease: "none" }, 0).to(
          card.querySelector("[data-shade]"),
          { opacity: 1, ease: "none" },
          0,
        );
      });
      ScrollTrigger.refresh();
    }, list);
    return () => ctx.revert();
  }, []);

  return (
    <section id="servicos" className="relative bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-[90rem] px-5 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <div>
            <p data-reveal className="ornament text-[0.7rem] font-semibold tracking-[0.3em] text-gold uppercase">
              Serviços
            </p>
            <h2 data-split className="mt-5 font-serif text-5xl leading-[0.95] font-light tracking-tight sm:text-7xl">
              Tudo para você se sentir <em className="text-rose-deep">linda</em>, num só lugar
            </h2>
          </div>
          <p data-reveal data-delay="0.15" className="max-w-xl text-[1.02rem] leading-relaxed text-taupe lg:justify-self-end">
            Unhas, sobrancelhas, pele e bem-estar com a experiência de mais de 30 anos da Renata e o carinho de toda a equipe.
            Atendimento somente com hora marcada — sem espera e com tempo para você.
          </p>
        </div>

        <div ref={listRef} className="mt-16 flex flex-col gap-6 sm:mt-20">
          {CATEGORIES.map((c, i) => (
            <article
              key={c.n}
              data-stack-card
              data-reveal="up"
              className="md:sticky md:top-[var(--stack-top)]"
              style={{ ["--stack-top" as string]: `calc(5.5rem + ${i * 0.9}rem)` }}
            >
              <div
                className="relative grid origin-top overflow-hidden rounded-[2rem] border border-espresso/8 shadow-[0_30px_70px_-40px_rgba(36,25,21,.45)] will-change-transform md:grid-cols-[0.9fr_1.1fr] lg:min-h-[30rem]"
                style={{ background: c.tone }}
              >
                <div className="relative min-h-64 overflow-hidden md:min-h-full">
                  {c.image ? (
                    <Image
                      src={c.image}
                      alt={c.alt ?? ""}
                      fill
                      sizes="(min-width: 768px) 45vw, 100vw"
                      className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(80%_70%_at_30%_30%,#f8efe8,transparent),linear-gradient(135deg,#e7cfc2,#c9998b)]">
                      <span className="font-serif text-[clamp(3rem,7vw,6rem)] leading-none font-light text-white/80 italic">
                        pele lisinha
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/35 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-espresso/10" />
                  <span className="absolute top-5 left-5 rounded-full bg-ivory/85 px-3 py-1 font-serif text-sm backdrop-blur">
                    {c.n} / 0{CATEGORIES.length}
                  </span>
                </div>
                <div data-shade className="pointer-events-none absolute inset-0 z-10 bg-espresso/25 opacity-0" />
                <div className="relative flex flex-col p-7 sm:p-10 lg:p-14">
                  <h3 className="font-serif text-4xl leading-none font-light sm:text-5xl lg:text-6xl">{c.name}</h3>
                  <p className="mt-4 max-w-md text-taupe">{c.lead}</p>
                  <ul className="mt-7 grid gap-0 border-t border-espresso/10">
                    {c.items.map((it) => (
                      <li key={it} className="group flex items-center justify-between gap-4 border-b border-espresso/10 py-3.5 text-[0.98rem]">
                        <span className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2">{it}</span>
                        <ArrowUpRight className="size-4 shrink-0 text-gold opacity-0 transition-all duration-500 group-hover:opacity-100" />
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
                    <BookButton category={c.book}>
                      <CalendarHeart /> Agendar
                    </BookButton>
                    <a
                      href={whatsappLink(`Olá, Renata! Queria tirar uma dúvida sobre ${c.name.toLowerCase()}.`)}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-cocoa transition-colors hover:bg-espresso/5"
                    >
                      <WhatsAppIcon className="size-4 text-whatsapp" /> Tirar dúvidas
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
