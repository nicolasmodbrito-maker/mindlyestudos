"use client";

import * as React from "react";
import gsap from "gsap";
import { CalendarHeart, Menu, X } from "lucide-react";
import { InstagramIcon as Instagram, WhatsAppIcon } from "./icons";
import { Logo } from "./logo";
import { BookButton } from "./booking";
import { Button } from "@/components/ui/button";
import { BUSINESS, DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from "@/lib/business";
import { cn } from "@/lib/utils";
import { useLenis } from "./motion";

const NAV = [
  { href: "#servicos", label: "Serviços" },
  { href: "#atelie", label: "Ateliê" },
  { href: "#galeria", label: "Galeria" },
  { href: "#sobre", label: "Sobre" },
  { href: "#avaliacoes", label: "Avaliações" },
  { href: "#visite", label: "Contato" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  React.useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 640 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const l = lenis?.current;
    if (open) l?.stop();
    else l?.start();
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open && menuRef.current) {
      gsap.fromTo(
        menuRef.current.querySelectorAll("[data-menu-item]"),
        { yPercent: 110, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.05, delay: 0.15 },
      );
    }
  }, [open, lenis]);

  const light = !scrolled && !open;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-[var(--ease-out-expo)]",
          // Desfoque de fundo só no computador: no celular ele é refeito a cada quadro da rolagem.
          open
            ? "bg-ivory"
            : scrolled
              ? "bg-ivory/95 shadow-[0_1px_0_rgba(36,25,21,.08)] lg:bg-ivory/80 lg:backdrop-blur-xl"
              : "bg-transparent",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className="mx-auto flex h-18 max-w-[90rem] items-center justify-between gap-6 px-5 lg:h-20 lg:px-10">
          <a href="#inicio" aria-label="Studio RR — início" className="relative z-10">
            <Logo tone={light ? "light" : "dark"} className="transition-colors duration-500" />
          </a>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className={cn(
                  "group relative px-3.5 py-2 text-[0.82rem] font-medium tracking-wide transition-colors",
                  light ? "text-ivory/85 hover:text-ivory" : "text-cocoa hover:text-espresso",
                )}
              >
                {n.label}
                <span className="absolute inset-x-3.5 bottom-1 h-px origin-left scale-x-0 bg-current transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a
              href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener"
              aria-label="WhatsApp"
              className={cn(
                "hidden size-10 place-items-center rounded-full border transition-colors sm:grid",
                light ? "border-ivory/30 text-ivory hover:bg-ivory/10" : "border-espresso/15 text-cocoa hover:bg-espresso/5",
              )}
            >
              <WhatsAppIcon className="size-4" />
            </a>
            <BookButton variant={light ? "light" : "default"} size="sm" className="hidden h-10 px-5 sm:inline-flex">
              <CalendarHeart /> Agendar
            </BookButton>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className={cn(
                "relative z-10 grid size-11 cursor-pointer place-items-center rounded-full transition-colors lg:hidden",
                light ? "text-ivory" : "text-espresso",
              )}
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Menu mobile em tela cheia: rola se não couber e fica acima da barra de agendamento. */}
      <div
        ref={menuRef}
        className={cn(
          "fixed inset-0 z-[45] flex flex-col overflow-y-auto overscroll-contain bg-ivory px-6 pt-24 pb-[max(2rem,env(safe-area-inset-bottom))] transition-[clip-path] duration-700 ease-[var(--ease-out-expo)] lg:hidden",
          open ? "[clip-path:circle(150%_at_100%_0%)]" : "pointer-events-none [clip-path:circle(0%_at_100%_0%)]",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <nav className="flex flex-col" aria-label="Menu">
          {NAV.map((n, i) => (
            <div key={n.href} className="overflow-hidden border-b border-espresso/10">
              <a
                data-menu-item
                href={n.href}
                onClick={() => setOpen(false)}
                className="flex items-baseline justify-between py-3.5 font-serif text-[1.9rem] leading-none text-espresso [@media(max-height:740px)]:py-2.5 [@media(max-height:740px)]:text-[1.6rem]"
              >
                {n.label}
                <span className="font-sans text-xs text-taupe">0{i + 1}</span>
              </a>
            </div>
          ))}
        </nav>
        <div className="mt-auto grid gap-3 pt-8" data-menu-item>
          <BookButton size="lg" onClick={() => setOpen(false)}>
            <CalendarHeart /> Agendar online
          </BookButton>
          <Button asChild variant="whatsapp" size="lg">
            <a href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener">
              <WhatsAppIcon /> {BUSINESS.phoneDisplay}
            </a>
          </Button>
          <a href={BUSINESS.instagramUrl} target="_blank" rel="noopener" className="mt-2 flex items-center justify-center gap-2 text-sm text-cocoa">
            <Instagram className="size-4" /> @{BUSINESS.instagram}
          </a>
        </div>
      </div>
    </>
  );
}

/** Botão flutuante do WhatsApp + barra fixa de agendamento no celular. */
export function FloatingCta() {
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <>
      <a
        href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
        target="_blank"
        rel="noopener"
        aria-label="Conversar no WhatsApp"
        className={cn(
          "group fixed right-5 bottom-6 z-40 hidden items-center gap-0 rounded-full bg-whatsapp p-4 text-white shadow-[0_18px_40px_-12px_rgba(31,168,85,.8)] transition-all duration-500 ease-[var(--ease-out-expo)] hover:gap-2 hover:pr-5 sm:flex",
          show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
        )}
      >
        <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-whatsapp/40 [animation-duration:2.6s]" />
        <WhatsAppIcon className="size-6" />
        <span className="max-w-0 overflow-hidden text-sm font-semibold whitespace-nowrap transition-[max-width] duration-500 group-hover:max-w-40">
          Fale com a Renata
        </span>
      </a>
      <div
        className={cn(
          "fixed inset-x-3 bottom-3 z-40 flex gap-2 rounded-full bg-espresso p-1.5 shadow-[0_20px_50px_-15px_rgba(36,25,21,.7)] transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] sm:hidden",
          "pb-[max(0.375rem,env(safe-area-inset-bottom))]",
          show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0",
        )}
      >
        <BookButton variant="gold" className="h-12 flex-1">
          <CalendarHeart /> Agendar horário
        </BookButton>
        <a
          href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
          target="_blank"
          rel="noopener"
          aria-label="WhatsApp"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-whatsapp text-white"
        >
          <WhatsAppIcon className="size-5" />
        </a>
      </div>
    </>
  );
}
