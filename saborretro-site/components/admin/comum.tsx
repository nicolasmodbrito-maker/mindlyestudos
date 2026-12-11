"use client";

import { Baby, Briefcase, Cake, GraduationCap, Heart, PartyPopper, Sparkles, type LucideIcon } from "lucide-react";
import type { Orcamento, Pedido, Regras } from "@/lib/tipos";
import { calcularOrcamento } from "@/lib/precificacao";
import { tipoEvento } from "@/lib/site";
import { cn } from "@/lib/cn";

export const ICONES_EVENTO: Record<string, LucideIcon> = {
  heart: Heart,
  cake: Cake,
  sparkles: Sparkles,
  briefcase: Briefcase,
  baby: Baby,
  graduation: GraduationCap,
  party: PartyPopper,
};

export function IconeEvento({ tipo, className }: { tipo: string; className?: string }) {
  const t = tipoEvento(tipo);
  const I = ICONES_EVENTO[t.icone] ?? PartyPopper;
  return <I className={className} />;
}

/** Bolinha colorida com o ícone do tipo de festa. */
export function AvatarEvento({ tipo, tamanho = "md", className }: { tipo: string; tamanho?: "sm" | "md" | "lg"; className?: string }) {
  const t = tipoEvento(tipo);
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-2xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]",
        tamanho === "sm" ? "size-9 rounded-xl [&_svg]:size-4" : tamanho === "lg" ? "size-14 [&_svg]:size-6" : "size-11 [&_svg]:size-5",
        className,
      )}
      style={{ background: `linear-gradient(145deg, ${t.cor}, color-mix(in oklab, ${t.cor} 70%, #2a1a12))` }}
      aria-hidden
    >
      <IconeEvento tipo={tipo} />
    </span>
  );
}

/** Valor que representa o pedido agora: fechado > proposta enviada > cálculo da IA. */
export function valorDoPedido(p: Pedido, o: Orcamento) {
  if (p.valorFechado != null && (p.status === "fechado" || p.status === "realizado")) return { valor: p.valorFechado, origem: "fechado" as const };
  if (p.resposta) return { valor: p.resposta.valor, origem: "proposta" as const };
  return { valor: o.total, origem: "estimado" as const };
}

export function orcamentoDe(p: Pedido, regras: Regras) {
  return calcularOrcamento(p.evento, regras);
}

/** Copia para a área de transferência (com plano B para navegadores antigos). */
export async function copiarTexto(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = texto;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    ta.remove();
    return ok;
  }
}

export function Carregando({ linhas = 4 }: { linhas?: number }) {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Carregando">
      <div className="h-9 w-64 animate-pulse rounded-2xl bg-cacau/8" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-3xl bg-white/70" />
        ))}
      </div>
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-3xl bg-white/70" />
      ))}
    </div>
  );
}
