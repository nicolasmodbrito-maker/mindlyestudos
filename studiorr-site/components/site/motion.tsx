"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  // No celular a barra do navegador some e volta ao rolar: isso não deve recalcular as animações.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const LenisContext = React.createContext<React.RefObject<Lenis | null> | null>(null);

export function useLenis() {
  return React.useContext(LenisContext);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Celular/tablet (toque). Neles a rolagem é nativa e não usamos efeitos presos à
 * rolagem (parallax com scrub): no iPhone o JavaScript chega um quadro atrasado e
 * o efeito "treme". As animações de entrada (por tempo) continuam.
 */
export function isTouchDevice() {
  return typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;
}

/** Rolagem suave global (Lenis) sincronizada com o GSAP ScrollTrigger. */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = React.useRef<Lenis | null>(null);

  React.useEffect(() => {
    // Lenis só no computador (mouse/trackpad). No toque, a rolagem nativa é a mais fluida.
    const lenis = prefersReducedMotion() || isTouchDevice() ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
    lenisRef.current = lenis;
    let tick: ((time: number) => void) | null = null;
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Links âncora (#servicos, #agendar…) com rolagem suave e compensação do header.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]');
      if (!a) return;
      const hash = a.getAttribute("href")!.replace(/^\//, "");
      if (hash.length < 2) return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target as HTMLElement, { offset: -72, duration: 1.4 });
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 72, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}

/** Quebra o texto em palavras mantendo <em>, <strong>, <br> etc. */
function splitWords(el: HTMLElement) {
  // Idempotente: em dev (StrictMode) o efeito roda duas vezes.
  const existing = el.querySelectorAll<HTMLElement>("[data-word]");
  if (existing.length) {
    existing.forEach((w) => (w.style.transform = ""));
    return Array.from(existing);
  }
  const words: HTMLElement[] = [];
  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent ?? "";
        if (!text.trim()) return;
        const frag = document.createDocumentFragment();
        text.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(" "));
            return;
          }
          const outer = document.createElement("span");
          outer.style.display = "inline-block";
          outer.style.overflow = "hidden";
          outer.style.verticalAlign = "top";
          outer.style.paddingBottom = "0.08em";
          outer.style.marginBottom = "-0.08em";
          const inner = document.createElement("span");
          inner.style.display = "inline-block";
          inner.dataset.word = "";
          inner.textContent = part;
          outer.appendChild(inner);
          frag.appendChild(outer);
          words.push(inner);
        });
        child.parentNode?.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE && (child as HTMLElement).tagName !== "BR") {
        walk(child);
      }
    });
  };
  walk(el);
  return words;
}

const REVEAL_FROM: Record<string, gsap.TweenVars> = {
  up: { y: 48, autoAlpha: 0 },
  down: { y: -32, autoAlpha: 0 },
  fade: { autoAlpha: 0 },
  left: { x: -56, autoAlpha: 0 },
  right: { x: 56, autoAlpha: 0 },
  scale: { scale: 0.92, autoAlpha: 0 },
  blur: { autoAlpha: 0, filter: "blur(14px)", y: 20 },
  clip: { clipPath: "inset(100% 0% 0% 0%)", autoAlpha: 1 },
  "clip-x": { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 1 },
  arch: { clipPath: "inset(30% 20% 30% 20% round 999px 999px 20px 20px)", autoAlpha: 0 },
};

/**
 * Motor de animações de rolagem. Basta marcar o HTML:
 *  data-reveal="up|fade|left|right|scale|blur|clip|clip-x|arch"  data-delay="0.2"
 *  data-split            → título entra palavra por palavra
 *  data-speed="0.85"     → parallax suave
 *  data-count="30"       → contador numérico
 *  data-stagger          → filhos diretos entram em sequência
 */
export function ScrollAnimations() {
  React.useEffect(() => {
    (window as unknown as { __rrAnim?: boolean }).__rrAnim = true;
    const reduce = prefersReducedMotion();
    const ctx = gsap.context(() => {
      const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      const splits = gsap.utils.toArray<HTMLElement>("[data-split]");
      const counters = gsap.utils.toArray<HTMLElement>("[data-count]");

      if (reduce) {
        reveals.forEach((el) => el.setAttribute("data-reveal-done", ""));
        splits.forEach((el) => el.setAttribute("data-split-done", ""));
        document.querySelectorAll("[data-stagger]").forEach((el) => el.setAttribute("data-stagger-done", ""));
        return;
      }

      reveals.forEach((el) => {
        const kind = el.dataset.reveal || "up";
        const from = REVEAL_FROM[kind] ?? REVEAL_FROM.up;
        const delay = Number(el.dataset.delay ?? 0);
        const isClip = kind.startsWith("clip") || kind === "arch";
        const img = isClip ? el.querySelector("img") : null;
        el.setAttribute("data-reveal-done", "");
        gsap.set(el, from);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: el.dataset.start ?? "top 88%", once: true },
          delay,
        });
        tl.to(el, {
          x: 0,
          y: 0,
          scale: 1,
          autoAlpha: 1,
          filter: "blur(0px)",
          clipPath: isClip
            ? kind === "arch"
              ? "inset(0% 0% 0% 0% round 999px 999px 20px 20px)"
              : "inset(0% 0% 0% 0%)"
            : undefined,
          duration: isClip ? 1.4 : 1.1,
          ease: isClip ? "expo.inOut" : "expo.out",
          clearProps: isClip ? "clipPath" : "transform,filter",
        });
        if (img) tl.from(img, { scale: 1.25, duration: 1.8, ease: "expo.out" }, 0.1);
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
        const items = Array.from(group.children) as HTMLElement[];
        gsap.set(items, { y: 40, autoAlpha: 0 });
        group.setAttribute("data-stagger-done", "");
        ScrollTrigger.create({
          trigger: group,
          start: "top 86%",
          once: true,
          onEnter: () =>
            gsap.to(items, {
              y: 0,
              autoAlpha: 1,
              duration: 1,
              ease: "expo.out",
              stagger: Number(group.dataset.stagger) || 0.08,
              clearProps: "transform",
            }),
        });
      });

      splits.forEach((el) => {
        const words = splitWords(el);
        el.setAttribute("data-split-done", "");
        gsap.set(words, { yPercent: 115, rotate: 4 });
        gsap.to(words, {
          yPercent: 0,
          rotate: 0,
          duration: 1.25,
          ease: "expo.out",
          stagger: 0.045,
          delay: Number(el.dataset.delay ?? 0),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      if (!isTouchDevice()) gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        const speed = Number(el.dataset.speed) || 0.9;
        gsap.fromTo(
          el,
          { y: () => (1 - speed) * -window.innerHeight * 0.35 },
          {
            y: () => (1 - speed) * window.innerHeight * 0.35,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          },
        );
      });

      counters.forEach((el) => {
        const end = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals ?? 0);
        const obj = { v: 0 };
        el.textContent = (0).toFixed(decimals).replace(".", ",");
        gsap.to(obj, {
          v: end,
          duration: 2.2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = obj.v.toFixed(decimals).replace(".", ",");
          },
        });
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    let size = "";
    let timer = 0;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const next = `${Math.round(width)}x${Math.round(height)}`;
      if (next === size) return;
      const first = !size;
      size = next;
      if (first) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, 250);
    });
    ro.observe(document.body);
    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(timer);
      ro.disconnect();
      ctx.revert();
    };
  }, []);
  return null;
}

/** Botão "magnético": acompanha levemente o cursor. */
export function Magnetic({ children, strength = 0.28 }: { children: React.ReactElement; strength?: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return (
    <span ref={ref} className="inline-block will-change-transform">
      {children}
    </span>
  );
}
