"use client";

import * as React from "react";
import Image from "next/image";
import gsap from "gsap";
import { InstagramIcon } from "./icons";
import { BUSINESS } from "@/lib/business";
import { prefersReducedMotion } from "./motion";

const PHOTOS = [
  { src: "/images/nails-gold.webp", alt: "Unhas com glitter dourado e cores vibrantes", label: "Unitárias decoradas", shape: "arch", h: "lg:h-[62vh]" },
  { src: "/images/nails-stars.webp", alt: "Unhas nude com estrelas vermelhas", label: "Estrelas à mão livre", shape: "rect", h: "lg:h-[48vh]" },
  { src: "/images/nails-mocha.webp", alt: "Unhas mocha", label: "Mocha clássico", shape: "rect", h: "lg:h-[56vh]" },
  { src: "/images/nails-polka.webp", alt: "Unhas com poá vermelho e branco", label: "Poá", shape: "arch", h: "lg:h-[46vh]" },
  { src: "/images/nails-nude.webp", alt: "Unhas nude quadradas", label: "Nude impecável", shape: "rect", h: "lg:h-[60vh]" },
  { src: "/images/nails-red.webp", alt: "Unhas vermelhas amendoadas", label: "Vermelho intenso", shape: "arch", h: "lg:h-[52vh]" },
  { src: "/images/nails-olive.webp", alt: "Unhas verde oliva com linhas", label: "Oliva com traços", shape: "rect", h: "lg:h-[44vh]" },
  { src: "/images/nails-french-sunflower.webp", alt: "Francesinha clássica", label: "Francesinha", shape: "arch", h: "lg:h-[58vh]" },
  { src: "/images/nails-glitter.webp", alt: "Unhas com glitter", label: "Glitter delicado", shape: "rect", h: "lg:h-[50vh]" },
];

/** Galeria em rolagem horizontal (desktop) e carrossel por toque (celular). */
export function Gallery() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const distance = () => track.scrollWidth - window.innerWidth;
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      track.querySelectorAll<HTMLElement>("[data-gimg]").forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          },
        );
      });
      return () => tween.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} id="galeria" className="relative overflow-hidden bg-espresso text-ivory lg:h-svh">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_15%_40%,rgba(176,138,85,.16),transparent_70%)]" />
      <div
        ref={trackRef}
        className="no-scrollbar relative flex scroll-px-5 snap-x snap-mandatory items-center gap-5 overflow-x-auto px-5 py-24 will-change-transform lg:h-full lg:snap-none lg:gap-10 lg:overflow-visible lg:px-16 lg:py-0"
        data-lenis-prevent-touch
      >
        <div className="flex w-[78vw] shrink-0 snap-start flex-col justify-center sm:w-[60vw] lg:w-[34vw]">
          <p className="ornament text-[0.7rem] font-semibold tracking-[0.3em] text-gold-light uppercase">Galeria</p>
          <h2 className="mt-5 font-serif text-5xl leading-[0.95] font-light sm:text-7xl">
            Trabalhos <em className="text-gradient-gold">reais</em>, feitos aqui
          </h2>
          <p className="mt-6 max-w-sm text-ivory/70">
            Cada foto é de uma cliente do studio. Arraste para o lado e se inspire para o seu próximo visual.
          </p>
          <p className="mt-10 hidden items-center gap-3 text-xs tracking-[0.25em] text-ivory/50 uppercase lg:flex">
            Role para explorar <span className="h-px w-16 bg-ivory/30" />
          </p>
        </div>
        {PHOTOS.map((p, i) => (
          <figure key={p.src + i} className={`relative shrink-0 snap-center ${i % 2 ? "lg:self-end lg:mb-[10vh]" : "lg:self-start lg:mt-[12vh]"}`}>
            <div
              className={`relative h-[58vh] max-h-[32rem] w-[70vw] overflow-hidden sm:w-[44vw] lg:aspect-[3/4] lg:max-h-none lg:w-auto ${p.h} ${
                p.shape === "arch" ? "rounded-t-full rounded-b-[1.6rem]" : "rounded-[1.6rem]"
              }`}
            >
              <div data-gimg className="absolute inset-y-0 -inset-x-[10%]">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 30vw, 70vw" className="object-cover" />
              </div>
            </div>
            <figcaption className="mt-4 flex items-center justify-between gap-6 text-sm text-ivory/70">
              <span className="font-serif text-lg text-ivory italic">{p.label}</span>
              <span className="text-xs tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            </figcaption>
          </figure>
        ))}
        <div className="flex w-[70vw] shrink-0 snap-center flex-col items-start justify-center gap-6 sm:w-[44vw] lg:w-[30vw] lg:pr-16">
          <p className="font-serif text-4xl leading-tight font-light sm:text-5xl">Tem muito mais no nosso Instagram</p>
          <a
            href={BUSINESS.instagramUrl}
            target="_blank"
            rel="noopener"
            className="group inline-flex items-center gap-3 rounded-full border border-ivory/25 px-6 py-3 text-sm font-semibold transition-colors hover:bg-ivory hover:text-espresso"
          >
            <InstagramIcon className="size-5" /> @{BUSINESS.instagram}
          </a>
        </div>
      </div>
    </section>
  );
}
