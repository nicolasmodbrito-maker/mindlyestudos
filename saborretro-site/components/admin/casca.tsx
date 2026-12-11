"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Inbox, LogOut, SlidersHorizontal, Sparkles, Wand } from "lucide-react";
import { sair } from "@/app/admin/login/actions";
import type { ModoDados } from "@/lib/cliente/loja";
import { cn } from "@/lib/cn";
import { usePainel } from "./provedor";

const ABAS = [
  { href: "/admin", nome: "Pedidos", icone: Inbox, ativa: (p: string) => p === "/admin" || p.startsWith("/admin/pedidos") },
  { href: "/admin/precos", nome: "Preços e IA", icone: SlidersHorizontal, ativa: (p: string) => p.startsWith("/admin/precos") },
];

export function Casca({ modo, claude, children }: { modo: ModoDados; claude: boolean; children: React.ReactNode }) {
  const caminho = usePathname();
  const { estado } = usePainel();
  const novos = estado?.pedidos.filter((p) => p.status === "novo").length ?? 0;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-cacau/8 bg-[#f6efe4]/85 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
          <Link href="/admin" className="flex shrink-0 items-baseline gap-2">
            <span className="font-script text-[30px] leading-none text-morango-escuro">Sabor Retrô</span>
            <span className="rotulo hidden text-[10px] text-cacau-3 sm:inline">Painel</span>
          </Link>

          <nav className="ml-2 hidden items-center gap-1 md:flex" aria-label="Seções do painel">
            {ABAS.map((a) => {
              const ativa = a.ativa(caminho);
              return (
                <Link
                  key={a.href}
                  href={a.href}
                  aria-current={ativa ? "page" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition",
                    ativa ? "bg-white text-cacau shadow-sm ring-1 ring-cacau/8" : "text-cacau-2 hover:bg-white/60 hover:text-cacau",
                  )}
                >
                  <a.icone className="size-4" />
                  {a.nome}
                  {a.href === "/admin" && novos > 0 && (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-neon px-1.5 text-[11px] font-bold text-white">{novos}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <span
              title={modo === "demo" ? "Demonstração: os pedidos e as regras ficam salvos só neste navegador." : "Pedidos e regras salvos no banco de dados."}
              className={cn(
                "hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold sm:inline-flex",
                modo === "demo" ? "bg-[#fff0cf] text-[#8a5300]" : "bg-[#ddf5e7] text-[#1d7a4b]",
              )}
            >
              <span className={cn("size-1.5 rounded-full", modo === "demo" ? "bg-[#e19a1d]" : "bg-[#1d9a5b]")} />
              {modo === "demo" ? "Demonstração" : "Online"}
            </span>
            <span
              title={
                claude
                  ? "As mensagens são escritas pelo Claude, sempre com os valores calculados pelas regras de vocês."
                  : "Sem chave do Claude: as mensagens são escritas pelo redator automático, com os mesmos valores e o mesmo tom."
              }
              className="hidden items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-cacau-2 ring-1 ring-cacau/10 lg:inline-flex"
            >
              {claude ? <Sparkles className="size-3.5 text-neon" /> : <Wand className="size-3.5 text-madeira-2" />}
              IA: {claude ? "Claude" : "redator automático"}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-cacau-2 hover:bg-white/70 hover:text-cacau"
            >
              <ExternalLink className="size-4" />
              <span className="hidden sm:inline">Ver site</span>
            </Link>
            <form action={sair}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-cacau-2 hover:bg-white/70 hover:text-cacau"
                title="Sair do painel"
              >
                <LogOut className="size-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </form>
          </div>
        </div>

        {/* abas no celular */}
        <nav className="mx-auto grid max-w-7xl grid-cols-2 gap-1 px-4 pb-2.5 md:hidden" aria-label="Seções do painel">
          {ABAS.map((a) => {
            const ativa = a.ativa(caminho);
            return (
              <Link
                key={a.href}
                href={a.href}
                aria-current={ativa ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition",
                  ativa ? "bg-white text-cacau shadow-sm ring-1 ring-cacau/8" : "text-cacau-2",
                )}
              >
                <a.icone className="size-4" />
                {a.nome}
                {a.href === "/admin" && novos > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-neon px-1.5 text-[11px] font-bold text-white">{novos}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 sm:pt-8">{children}</main>
    </>
  );
}
