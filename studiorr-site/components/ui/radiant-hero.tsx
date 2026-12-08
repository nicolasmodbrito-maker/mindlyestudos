"use client";

/*
 * Radiant Hero — carrossel de abertura com transição "pixel fade" em canvas.
 * Adaptado para o Studio RR: os slides são as fotos reais do studio e o card
 * de produto virou um card de serviço com agendamento direto.
 *
 * - No celular a foto ocupa a tela inteira; no desktop ela fica num painel à
 *   direita (as fotos originais são verticais) com o texto sobre fundo escuro.
 * - Pausa com o ponteiro em cima ou com foco do teclado; respeita reduced-motion.
 */

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";

export interface Media {
  type: "image" | "video";
  src: string;
  alt: string;
}

export interface FeaturedService {
  name: string;
  category: string;
  image: Media;
  /** Segunda foto, mostrada com o card em hover. */
  hoverImage: string;
  badges: string[];
  /** Ex.: "Sob consulta" ou "a partir de R$ 90". */
  price: string;
  rating: number;
  reviews: string;
  onBook: () => void;
  onWhatsApp: () => void;
}

export interface Slide {
  eyebrow: string;
  title: ReactNode;
  description: string;
  media: Media;
  product: FeaturedService;
}

/** Tempo entre slides e duração da transição em pixels, em ms. */
const INTERVAL = 6500;
const FADE = 1100;

const buttonClass =
  "inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-secondary text-sm font-medium text-secondary-foreground transition-all outline-none hover:bg-secondary/90 focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px";
const arrowClass =
  "absolute bottom-7 z-20 flex size-12 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white backdrop-blur-sm transition-colors outline-none hover:bg-white/15 focus-visible:ring-3 focus-visible:ring-white/50";

const Icon = ({ d, className }: { d: string; className: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    className={className}
  >
    <path d={d} />
  </svg>
);

const STARS = [0, 1, 2, 3, 4]
  .map(
    (star) =>
      `M${star * 24 + 12} 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2 1.2-6.8-5-4.9 6.9-1z`,
  )
  .join("");

export const Component = ({
  slides,
  actions,
  footer,
}: {
  slides: Slide[];
  /** Botões principais (agendar / WhatsApp), iguais em todos os slides. */
  actions?: ReactNode;
  /** Conteúdo extra no rodapé do hero (ex.: selo de avaliação). */
  footer?: ReactNode;
}) => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // Fora da tela (ou com a aba escondida) o carrossel para: a troca de foto em
  // canvas é pesada e travava a rolagem no resto da página.
  const [onScreen, setOnScreen] = useState(true);
  const rootRef = useRef<HTMLElement>(null);
  const running = !paused && onScreen;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let inView = true;
    const update = () => setOnScreen(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }, { threshold: 0.2 });
    io.observe(root);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const step = (by: number) =>
    setActive((index) => (index + by + slides.length) % slides.length);

  useEffect(() => {
    if (!running) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () => setActive((active + 1) % slides.length),
      INTERVAL,
    );
    return () => window.clearTimeout(timer);
  }, [active, running, slides.length]);

  // Entrada: a foto "respira", o texto sobe e o card desliza.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-hero-media]", { scale: 1.18, duration: 2.4 }, 0)
        .from("[data-hero-veil]", { autoAlpha: 1, duration: 1.4, ease: "power2.out" }, 0)
        .from("[data-hero-in]", { y: 46, autoAlpha: 0, duration: 1.4, stagger: 0.09 }, 0.35)
        .from("[data-hero-card]", { x: 60, autoAlpha: 0, duration: 1.5 }, 0.6)
        .from("[data-hero-ui]", { autoAlpha: 0, duration: 1 }, 1);
      // Parallax suave ao rolar para fora do hero (só com mouse: no toque ele treme).
      if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
      gsap.to("[data-hero-media]", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-hero-copy]", {
        yPercent: -18,
        autoAlpha: 0.2,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const textClass = (index: number) =>
    `col-start-1 row-start-1 transition-[opacity,visibility,transform] motion-reduce:transition-none ${
      index === active
        ? "visible opacity-100 translate-y-0 delay-400 duration-700"
        : "invisible opacity-0 translate-y-3 delay-150 duration-300"
    }`;

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Destaques do Studio RR"
      className="relative isolate flex min-h-[44rem] w-screen max-w-full flex-col justify-end overflow-hidden bg-espresso px-5 pt-28 pb-28 h-svh lg:h-dvh lg:justify-center lg:px-16 lg:pb-16 xl:px-24"
      onFocus={(event) => setPaused(event.target.matches(":focus-visible"))}
      onBlur={() => setPaused(false)}
    >
      {/* Mídia: tela cheia no celular, painel à direita no desktop */}
      <div
        className="absolute inset-0 overflow-hidden lg:left-auto lg:w-[56%] lg:[mask-image:linear-gradient(to_right,transparent,#000_22%)]"
        aria-hidden={false}
      >
        <div data-hero-media className="absolute inset-0">
          <PixelFade
            active={active}
            duration={FADE}
            media={slides.map((slide) => slide.media)}
            cellSize={44}
          />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(36,25,21,.5)_0%,rgba(36,25,21,.2)_18%,rgba(36,25,21,.78)_42%,rgba(36,25,21,.95)_100%)] lg:bg-[radial-gradient(90%_70%_at_18%_50%,rgba(36,25,21,.9),rgba(36,25,21,.35)_60%,transparent)]" />
      <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(60%_50%_at_20%_30%,rgba(176,138,85,.18),transparent_70%)] lg:block" />
      <div data-hero-veil className="pointer-events-none absolute inset-0 bg-espresso opacity-0" />

      <div
        className="relative z-10 flex flex-col gap-7 lg:max-w-[min(100%,82rem)] lg:flex-row lg:items-end lg:justify-between lg:gap-12"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <div data-hero-copy className="flex max-w-2xl flex-col text-ivory lg:pb-8">
          <div className="grid items-end">
            {slides.map((slide, index) => (
              <div key={index} className={textClass(index)} aria-hidden={index !== active}>
                <p data-hero-in className="mb-5 flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.32em] text-gold-light uppercase">
                  <span className="h-px w-8 bg-gold-light/70" />
                  {slide.eyebrow}
                </p>
                <h1 data-hero-in className="font-serif text-[2.9rem] leading-[0.98] font-light tracking-[-0.01em] text-balance sm:text-6xl xl:text-[5.4rem]">
                  {slide.title}
                </h1>
                <p data-hero-in className="mt-5 max-w-lg text-[0.98rem] leading-relaxed text-ivory/80 sm:text-lg">
                  {slide.description}
                </p>
              </div>
            ))}
          </div>
          {actions && (
            <div data-hero-in className="mt-8 flex flex-wrap gap-3">
              {actions}
            </div>
          )}
          {footer && (
            <div data-hero-in className="mt-8 hidden lg:block">
              {footer}
            </div>
          )}
        </div>

        <div
          data-hero-card
          className="group flex overflow-hidden rounded-[1.4rem] bg-ivory/95 text-foreground shadow-[0_30px_80px_-30px_rgba(0,0,0,.6)] max-lg:max-w-md md:w-80 md:shrink-0 md:flex-col"
        >
          <div className="relative w-28 shrink-0 overflow-hidden md:aspect-[0.82] md:w-full">
            <PixelFade
              active={active}
              duration={FADE}
              media={slides.map((slide) => slide.product.image)}
              cellSize={28}
            />
            {slides.map(({ product }, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={index}
                src={product.hoverImage}
                alt=""
                className={`absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 ${index === active ? "group-hover:opacity-100" : ""}`}
              />
            ))}
            <div className="absolute inset-x-0 top-0 grid p-4 max-md:hidden">
              {slides.map((slide, index) => (
                <ul
                  key={index}
                  className={`flex flex-col gap-2 ${textClass(index)}`}
                >
                  {slide.product.badges.map((badge) => (
                    <li
                      key={badge}
                      className="w-fit rounded-full bg-ivory/90 px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-wider text-espresso uppercase backdrop-blur"
                    >
                      {badge}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 flex translate-y-full gap-2 p-4 transition-transform duration-350 group-focus-within:translate-y-0 group-hover:translate-y-0 max-md:hidden">
              <button
                type="button"
                aria-label="Agendar este serviço"
                className={`w-9 ${buttonClass}`}
                onClick={() => slides[active].product.onBook()}
              >
                <Icon
                  className="size-4 stroke-2"
                  d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM12 14v4M10 16h4"
                />
              </button>
              <button type="button" className={`flex-1 ${buttonClass}`} onClick={() => slides[active].product.onBook()}>
                Agendar agora
              </button>
              <button
                type="button"
                aria-label="Perguntar no WhatsApp"
                className={`w-9 ${buttonClass}`}
                onClick={() => slides[active].product.onWhatsApp()}
              >
                <Icon
                  className="size-4 stroke-2"
                  d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"
                />
              </button>
            </div>
          </div>

          <div className="grid flex-1 p-4">
            {slides.map(({ product }, index) => (
              <div key={index} className={textClass(index)}>
                <p className="text-[0.68rem] font-semibold tracking-[0.2em] text-gold uppercase">
                  {product.category}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-x-3 text-sm max-md:flex-col">
                  <button type="button" onClick={product.onBook} className="cursor-pointer text-left font-serif text-xl leading-tight hover:underline">
                    {product.name}
                  </button>
                  <p className="flex gap-2 text-xs whitespace-nowrap text-muted-foreground">
                    {product.price}
                  </p>
                </div>
                <div className="mt-2 flex items-center gap-2.5">
                  <svg
                    viewBox="0 0 120 24"
                    role="img"
                    aria-label={`${product.rating} de 5 estrelas`}
                    className="h-3.5"
                  >
                    <path d={STARS} className="fill-foreground/15" />
                    <path
                      d={STARS}
                      className="fill-gold"
                      style={{
                        clipPath: `inset(0 ${100 - product.rating * 20}% 0 0)`,
                      }}
                    />
                  </svg>
                  <p className="text-[0.68rem] text-muted-foreground uppercase">
                    {product.reviews}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div data-hero-ui className="contents">
        <button
          type="button"
          aria-label="Slide anterior"
          className={`left-4 lg:left-auto lg:right-28 ${arrowClass}`}
          onClick={() => step(-1)}
        >
          <Icon className="size-6 stroke-[1.5]" d="m15 18-6-6 6-6" />
        </button>
        <button
          type="button"
          aria-label="Próximo slide"
          className={`right-4 lg:right-12 ${arrowClass}`}
          onClick={() => step(1)}
        >
          <Icon className="size-6 stroke-[1.5]" d="m9 18 6-6-6-6" />
        </button>
        <div className="absolute bottom-10 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 lg:left-auto lg:right-48 lg:translate-x-0">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Mostrar slide ${index + 1}`}
              aria-current={index === active}
              className="group/dot cursor-pointer p-1.5"
              onClick={() => setActive(index)}
            >
              <span className="relative block h-[3px] w-7 overflow-hidden rounded-full bg-white/30">
                <span
                  key={index === active && running ? `run-${active}` : "idle"}
                  className="absolute inset-y-0 left-0 rounded-full bg-gold-light"
                  style={{
                    width: index === active ? "100%" : "0%",
                    animation: index === active && running ? `rr-progress ${INTERVAL}ms linear` : undefined,
                  }}
                />
              </span>
            </button>
          ))}
        </div>
        <style>{`@keyframes rr-progress{from{width:0%}to{width:100%}}`}</style>
      </div>
    </section>
  );
};

interface PixelFadeProps {
  media: Media[];
  active: number;
  duration: number;
  /** Rough size of each square in pixels. */
  cellSize: number;
}

type MediaElement = HTMLImageElement | HTMLVideoElement;

/** Draws an image or video into a canvas the way object-cover would. */
const drawCover = (layer: HTMLCanvasElement, source: MediaElement) => {
  const { width, height } = layer;
  const isVideo = "videoWidth" in source;
  if (isVideo && source.readyState < 2) return false;
  const w = isVideo ? source.videoWidth : source.naturalWidth;
  const h = isVideo ? source.videoHeight : source.naturalHeight;
  if (!w || !h) return false;
  const scale = Math.max(width / w, height / h);
  layer
    .getContext("2d")
    ?.drawImage(
      source,
      (width - w * scale) / 2,
      (height - h * scale) / 2,
      w * scale,
      h * scale,
    );
  return true;
};

const createLayer = (width: number, height: number) => {
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  return layer;
};

/** Stacked media that changes square by square: flat pixels first, then detail. */
const PixelFade = ({ media, active, duration, cellSize }: PixelFadeProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRefs = useRef<(MediaElement | null)[]>([]);
  // The media under the canvas. A new object each time, so every finished fade
  // clears the canvas, even one that ends where it began.
  const [settled, setSettled] = useState({ index: active });
  const settledIndex = useRef(active);
  const fading = useRef(false);

  // The real element is in place by now, so the canvas can go.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    settledIndex.current = settled.index;
    fading.current = false;
  }, [settled]);

  // Only the videos on screen play.
  useEffect(() => {
    mediaRefs.current.forEach((element, index) => {
      if (!element || !("play" in element)) return;
      if (index === active || index === settled.index) {
        element.play().catch(() => {});
      } else {
        element.pause();
      }
    });
  }, [active, settled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const source = mediaRefs.current[active];
    const outgoing = mediaRefs.current[settledIndex.current];
    if (!canvas || !context || !source || !outgoing) return;
    if (active === settledIndex.current && !fading.current) return;
    if (
      !canvas.clientWidth ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setSettled({ index: active });
      return;
    }

    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const ratio = Math.min(
      window.devicePixelRatio,
      touch ? 1.5 : 2,
      Math.max(1600 / canvas.clientWidth, 0.75),
    );
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    const columns = Math.max(1, Math.round(canvas.clientWidth / cellSize));
    const rows = Math.max(1, Math.round(canvas.clientHeight / cellSize));

    // Picked during a fade: hold what is on screen and fade on from there.
    let held: HTMLCanvasElement | null = null;
    if (fading.current) {
      held = createLayer(width, height);
      drawCover(held, outgoing);
      held.getContext("2d")?.drawImage(canvas, 0, 0, width, height);
    }
    fading.current = true;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const sharp = createLayer(width, height);
    const pixels = createLayer(columns, rows);
    const pixelContext = pixels.getContext("2d");
    if (!pixelContext) return;
    pixelContext.imageSmoothingQuality = "high";

    const cells = Array.from({ length: columns * rows }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = Math.round((column * width) / columns);
      const y = Math.round((row * height) / rows);
      return {
        column,
        row,
        x,
        y,
        w: Math.round(((column + 1) * width) / columns) - x,
        h: Math.round(((row + 1) * height) / rows) - y,
        delay: Math.random() * 0.55,
      };
    });

    let frame = 0;
    let start = 0;
    let ready = false;
    const isVideo = "videoWidth" in source;
    const draw = (now: number) => {
      start ||= now;
      const progress = Math.min((now - start) / duration, 1);
      if (!ready || isVideo) {
        const drawn = drawCover(sharp, source);
        if (drawn && !ready) {
          ready = true;
          pixelContext.drawImage(sharp, 0, 0, columns, rows);
        }
      }
      context.clearRect(0, 0, width, height);
      context.imageSmoothingEnabled = false;
      if (held) context.drawImage(held, 0, 0);
      for (const { column, row, x, y, w, h, delay } of ready ? cells : []) {
        const local = (progress - delay) / 0.45;
        if (local <= 0) continue;
        const detail = Math.min(Math.max((local - 0.5) * 2, 0), 1);
        if (detail < 1) {
          context.globalAlpha = Math.min(local * 3, 1);
          context.drawImage(pixels, column, row, 1, 1, x, y, w, h);
        }
        if (detail > 0) {
          context.globalAlpha = detail;
          context.drawImage(sharp, x, y, w, h, x, y, w, h);
        }
      }
      context.globalAlpha = 1;
      if (progress < 1) frame = window.requestAnimationFrame(draw);
      else setSettled({ index: active });
    };
    frame = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frame);
  }, [active, duration, cellSize]);

  return (
    <div className="absolute inset-0">
      {media.map(({ type, src, alt }, index) => {
        const mediaClass = `absolute inset-0 size-full object-cover ${index === settled.index ? "" : "opacity-0"}`;
        const eager = index === 0;
        return type === "video" ? (
          <video
            key={src}
            ref={(node) => {
              mediaRefs.current[index] = node;
            }}
            src={src}
            aria-label={alt}
            aria-hidden={index !== active}
            className={mediaClass}
            autoPlay={index === active}
            preload="auto"
            loop
            muted
            playsInline
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            ref={(node) => {
              mediaRefs.current[index] = node;
            }}
            src={src}
            alt={alt}
            aria-hidden={index !== active}
            className={mediaClass}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "auto"}
            decoding="async"
          />
        );
      })}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full"
      />
    </div>
  );
};
