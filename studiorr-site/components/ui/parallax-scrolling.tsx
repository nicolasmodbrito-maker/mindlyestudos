"use client";

/*
 * Parallax em camadas (GSAP ScrollTrigger + Lenis).
 * Baseado no componente "parallax-scrolling" (Osmo). Adaptações para o Studio RR:
 *  - As camadas de montanha viraram ilustrações vetoriais (arcos + ondas de seda)
 *    nas cores da marca: nítidas em qualquer tela e muito leves.
 *  - O Lenis agora é global (components/site/motion.tsx) para não criar duas
 *    instâncias; aqui só registramos o timeline.
 *  - A limpeza mata apenas os ScrollTriggers deste componente (o original
 *    matava todos os da página).
 */

import React, { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const LAYERS = [
  { layer: "1", yPercent: 70 },
  { layer: "2", yPercent: 55 },
  { layer: "3", yPercent: 40 },
  { layer: "4", yPercent: 10 },
];

function BackLayer() {
  const arches = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" className="parallax__svg" aria-hidden>
      <defs>
        <radialGradient id="rr-pearl" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffaf4" />
          <stop offset="55%" stopColor="#f6e4d8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#f0d3c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rr-arch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="800" cy="420" r="330" fill="url(#rr-pearl)" />
      {arches.map((i) => {
        const w = 150;
        const gap = 28;
        const total = arches.length * w + (arches.length - 1) * gap;
        const x = 800 - total / 2 + i * (w + gap);
        const lift = Math.abs(i - 4) * 34;
        const top = 470 + lift;
        return (
          <path
            key={i}
            d={`M${x},1000 V${top} A${w / 2},${w / 2} 0 0 1 ${x + w},${top} V1000`}
            fill="url(#rr-arch)"
            stroke="#b08a55"
            strokeOpacity="0.35"
            strokeWidth="1.4"
          />
        );
      })}
    </svg>
  );
}

function MidLayer() {
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" className="parallax__svg" aria-hidden>
      <defs>
        <linearGradient id="rr-silk-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#efd2c6" />
          <stop offset="50%" stopColor="#e3b9ab" />
          <stop offset="100%" stopColor="#f1d9cf" />
        </linearGradient>
        <linearGradient id="rr-silk-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c99486" />
          <stop offset="45%" stopColor="#dcae9f" />
          <stop offset="100%" stopColor="#bf8779" />
        </linearGradient>
      </defs>
      <path
        d="M0,650 C210,575 390,705 610,648 C830,590 990,528 1210,604 C1390,668 1505,618 1600,588 L1600,1000 L0,1000 Z"
        fill="url(#rr-silk-a)"
      />
      <path
        d="M0,650 C210,575 390,705 610,648 C830,590 990,528 1210,604 C1390,668 1505,618 1600,588"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <path
        d="M0,760 C250,700 430,815 715,752 C975,698 1165,672 1365,734 C1490,772 1565,752 1600,742 L1600,1000 L0,1000 Z"
        fill="url(#rr-silk-b)"
      />
    </svg>
  );
}

function FrontLayer() {
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" className="parallax__svg" aria-hidden>
      <defs>
        <linearGradient id="rr-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b2a25" />
          <stop offset="35%" stopColor="#241915" />
        </linearGradient>
      </defs>
      <path d="M0,858 C270,800 492,912 774,866 C1046,822 1252,792 1600,852 L1600,1000 L0,1000 Z" fill="url(#rr-front)" />
      <path
        d="M0,858 C270,800 492,912 774,866 C1046,822 1252,792 1600,852"
        fill="none"
        stroke="#d8bd8c"
        strokeOpacity="0.7"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function ParallaxComponent({
  eyebrow,
  title,
  children,
  id,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  id?: string;
}) {
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = parallaxRef.current;
    const triggerElement = root?.querySelector<HTMLElement>("[data-parallax-layers]");
    if (!root || !triggerElement) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // No toque as camadas ficam paradas: parallax preso à rolagem treme no iPhone.
    const scrub = !window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const ctx = gsap.context(() => {
      if (scrub) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerElement,
          start: "0% 0%",
          end: "100% 0%",
          scrub: 0,
        },
      });

      LAYERS.forEach((layerObj, idx) => {
        tl.to(
          triggerElement.querySelectorAll(`[data-parallax-layer="${layerObj.layer}"]`),
          {
            yPercent: layerObj.yPercent,
            ease: "none",
          },
          idx === 0 ? undefined : "<",
        );
      });
      }

      // Título "acende" ao entrar.
      gsap.from(root.querySelectorAll("[data-parallax-title] > *"), {
        yPercent: 60,
        autoAlpha: 0,
        duration: 1.6,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: triggerElement, start: "top 75%", once: true },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div className="parallax relative" ref={parallaxRef} id={id}>
      <style>{`
        .parallax__header{position:relative;height:100svh;min-height:36rem}
        .parallax__visuals{position:absolute;inset:0;height:120%;overflow:hidden;
          background:linear-gradient(180deg,#f8f3ee 0%,#f5e6dc 38%,#efd3c6 70%,#e8c4b6 100%)}
        .parallax__layers{position:absolute;inset:0;overflow:hidden}
        .parallax__layer-img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
        .parallax__svg{position:absolute;inset:0;width:100%;height:100%}
        .parallax__layer-title{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
          padding-bottom:16vh;text-align:center}
        @media (hover:hover) and (pointer:fine){.parallax__layer-img,.parallax__layer-title{will-change:transform}}
        .parallax__fade{position:absolute;left:0;right:0;bottom:0;height:22%;
          background:linear-gradient(to bottom,transparent,#241915 88%);pointer-events:none}
        .parallax__black-line-overflow{position:absolute;left:0;right:0;bottom:-1px;height:2px;background:#241915;z-index:20}
      `}</style>
      <section className="parallax__header">
        <div className="parallax__visuals">
          <div className="parallax__black-line-overflow"></div>
          <div data-parallax-layers className="parallax__layers">
            <div data-parallax-layer="1" className="parallax__layer-img">
              <BackLayer />
            </div>
            <div data-parallax-layer="2" className="parallax__layer-img">
              <MidLayer />
            </div>
            <div data-parallax-layer="3" className="parallax__layer-title">
              <div data-parallax-title className="flex flex-col items-center">
                {eyebrow && (
                  <p className="mb-4 text-[0.7rem] font-semibold tracking-[0.34em] text-rose-deep uppercase">{eyebrow}</p>
                )}
                <h2 className="parallax__title font-serif text-[clamp(4.2rem,15vw,13rem)] leading-[0.85] font-light tracking-[-0.03em] text-espresso">
                  {title}
                </h2>
              </div>
            </div>
            <div data-parallax-layer="4" className="parallax__layer-img">
              <FrontLayer />
            </div>
          </div>
          <div className="parallax__fade"></div>
        </div>
      </section>
      <section className="parallax__content relative z-10 bg-espresso">{children}</section>
    </div>
  );
}
