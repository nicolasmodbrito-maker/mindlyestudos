"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/cn";

const LINKS = [
  { texto: "O carrinho", link: "#carrinho" },
  { texto: "Como funciona", link: "#como-funciona" },
  { texto: "Eventos", link: "#eventos" },
  { texto: "Pacotes", link: "#pacotes" },
  { texto: "Dúvidas", link: "#duvidas" },
];

/** Barra de vidro que aparece depois do herói. */
export function NavFixa() {
  const [visivel, setVisivel] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [escuro, setEscuro] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("inicio");
    let raf = 0;
    const medir = () => {
      raf = 0;
      const fim = hero ? hero.getBoundingClientRect().bottom : 0;
      setVisivel(fim < 80);
      const t = document.documentElement.dataset.tema;
      setEscuro(t === "uva" || t === "cacau");
    };
    const agendar = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    agendar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    const mo = new MutationObserver(agendar);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-all duration-500 ease-[var(--ease-saida)] sm:px-5",
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-6 opacity-0",
      )}
    >
      <nav
        aria-label="Menu"
        className={cn(
          "mx-auto flex max-w-6xl items-center gap-3 rounded-full py-2 pr-2 pl-5 transition-colors duration-700",
          escuro ? "vidro-escuro text-white" : "vidro text-cacau",
        )}
      >
        <a href="#inicio" className="font-script text-[28px] leading-none whitespace-nowrap" onClick={() => setAberto(false)}>
          {SITE.marca}
        </a>
        <div className="ml-auto hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <a key={l.link} href={l.link} className="rounded-full px-3.5 py-2 text-sm font-medium opacity-80 transition hover:bg-white/30 hover:opacity-100">
              {l.texto}
            </a>
          ))}
        </div>
        <a
          href="#orcamento"
          className="ml-auto inline-flex items-center gap-2 rounded-full bg-neon px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgb(255_61_127/0.9)] transition hover:brightness-110 lg:ml-2"
          onClick={() => setAberto(false)}
        >
          Pedir orçamento
        </a>
        <button
          type="button"
          className="grid size-10 place-items-center rounded-full hover:bg-white/30 lg:hidden"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberto}
          onClick={() => setAberto((a) => !a)}
        >
          {aberto ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>
      <div
        className={cn(
          "mx-auto mt-2 max-w-6xl overflow-hidden rounded-3xl transition-all duration-500 lg:hidden",
          escuro ? "vidro-escuro text-white" : "vidro text-cacau",
          aberto ? "max-h-96 opacity-100" : "pointer-events-none max-h-0 opacity-0",
        )}
      >
        <div className="grid p-2">
          {LINKS.map((l) => (
            <a key={l.link} href={l.link} onClick={() => setAberto(false)} className="rounded-2xl px-4 py-3 text-base font-medium hover:bg-white/30">
              {l.texto}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
