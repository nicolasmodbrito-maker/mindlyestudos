"use client";

import Link from "next/link";
import { forwardRef } from "react";
import type { StatusPedido } from "@/lib/tipos";
import { STATUS } from "@/lib/pedidos";
import { cn } from "@/lib/cn";

type Variante = "primario" | "neon" | "secundario" | "fantasma" | "perigo" | "whatsapp";
type Tamanho = "sm" | "md" | "lg";

const VARIANTES: Record<Variante, string> = {
  primario: "bg-cacau text-creme hover:bg-cacau/90 shadow-sm",
  neon: "bg-neon text-white hover:brightness-110 shadow-[0_10px_30px_-12px_rgb(255_61_127/0.9)]",
  secundario: "bg-white text-cacau ring-1 ring-cacau/12 hover:bg-creme hover:ring-cacau/20",
  fantasma: "text-cacau-2 hover:bg-cacau/6 hover:text-cacau",
  perigo: "bg-white text-[#a3243f] ring-1 ring-[#a3243f]/25 hover:bg-[#fff0f3]",
  whatsapp: "bg-[#1fa855] text-white hover:bg-[#1b9a4d] shadow-[0_10px_30px_-14px_rgb(31_168_85/0.9)]",
};
const TAMANHOS: Record<Tamanho, string> = {
  sm: "h-9 px-3.5 text-[13px] gap-1.5 rounded-xl",
  md: "h-11 px-4.5 text-sm gap-2 rounded-2xl",
  lg: "h-13 px-6 text-[15px] gap-2.5 rounded-2xl",
};

export function classeBotao(variante: Variante = "secundario", tamanho: Tamanho = "md", extra?: string) {
  return cn(
    "inline-flex items-center justify-center font-semibold whitespace-nowrap transition disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    VARIANTES[variante],
    TAMANHOS[tamanho],
    extra,
  );
}

export const Botao = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; tamanho?: Tamanho }>(function Botao(
  { variante = "secundario", tamanho = "md", className, type = "button", ...props },
  ref,
) {
  return <button ref={ref} type={type} className={classeBotao(variante, tamanho, className)} {...props} />;
});

export function BotaoLink({
  href,
  variante = "secundario",
  tamanho = "md",
  className,
  ...props
}: React.ComponentProps<typeof Link> & { variante?: Variante; tamanho?: Tamanho }) {
  return <Link href={href} className={classeBotao(variante, tamanho, className)} {...props} />;
}

export function Cartao({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-3xl bg-white ring-1 ring-cacau/8 shadow-[0_1px_2px_rgb(42_26_18/0.04),0_12px_32px_-18px_rgb(42_26_18/0.18)]", className)}
      {...props}
    />
  );
}

export function EtiquetaStatus({ status, className }: { status: StatusPedido; className?: string }) {
  const s = STATUS[status];
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", className)}
      style={{ background: s.fundo, color: s.cor }}
    >
      <span className="size-1.5 rounded-full" style={{ background: s.cor }} />
      {s.nome}
    </span>
  );
}

export function Etiqueta({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full bg-cacau/6 px-2.5 py-1 text-xs font-semibold text-cacau-2", className)} {...props} />;
}

export const entradaPainel =
  "h-11 w-full rounded-2xl bg-white px-3.5 text-[15px] text-cacau ring-1 ring-cacau/15 outline-none transition placeholder:text-cacau-3/60 focus:ring-2 focus:ring-cacau/50 disabled:bg-creme disabled:text-cacau-3";

export function Rotulo({ children, dica, className }: { children: React.ReactNode; dica?: React.ReactNode; className?: string }) {
  return (
    <span className={cn("grid gap-0.5", className)}>
      <span className="text-sm font-semibold text-cacau">{children}</span>
      {dica && <span className="text-[13px] leading-snug text-cacau-3">{dica}</span>}
    </span>
  );
}

/** Interruptor (sim/não). */
export function Alternar({
  ligado,
  aoMudar,
  rotulo,
  desabilitado,
}: {
  ligado: boolean;
  aoMudar: (v: boolean) => void;
  rotulo: string;
  desabilitado?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      disabled={desabilitado}
      onClick={() => aoMudar(!ligado)}
      className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50", ligado ? "bg-[#1d7a4b]" : "bg-cacau/20")}
    >
      <span className={cn("absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform", ligado && "translate-x-5")} />
    </button>
  );
}

/** Campo numérico com prefixo/sufixo (R$, %, h, dias…). */
export function CampoNumero({
  valor,
  aoMudar,
  prefixo,
  sufixo,
  min,
  max,
  passo = 1,
  className,
  rotulo,
  largura = "w-full",
}: {
  valor: number;
  aoMudar: (v: number) => void;
  prefixo?: string;
  sufixo?: string;
  min?: number;
  max?: number;
  passo?: number;
  className?: string;
  rotulo?: string;
  largura?: string;
}) {
  return (
    <span className={cn("relative inline-flex items-center", largura, className)}>
      {prefixo && <span className="pointer-events-none absolute left-3.5 text-sm font-semibold text-cacau-3">{prefixo}</span>}
      <input
        type="number"
        inputMode="decimal"
        aria-label={rotulo}
        value={Number.isFinite(valor) ? valor : 0}
        min={min}
        max={max}
        step={passo}
        onChange={(e) => {
          const v = e.target.value === "" ? 0 : Number(e.target.value);
          if (Number.isFinite(v)) aoMudar(v);
        }}
        className={cn(
          entradaPainel,
          "tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none",
          prefixo && "pl-10",
          sufixo && "pr-12",
        )}
      />
      {sufixo && <span className="pointer-events-none absolute right-3.5 text-sm font-semibold text-cacau-3">{sufixo}</span>}
    </span>
  );
}

/** Controle segmentado. */
export function Segmentado<T extends string | number>({
  opcoes,
  valor,
  aoMudar,
  className,
}: {
  opcoes: { valor: T; rotulo: React.ReactNode }[];
  valor: T;
  aoMudar: (v: T) => void;
  className?: string;
}) {
  return (
    <div role="radiogroup" className={cn("inline-flex flex-wrap gap-1 rounded-2xl bg-cacau/6 p-1", className)}>
      {opcoes.map((o) => (
        <button
          key={String(o.valor)}
          type="button"
          role="radio"
          aria-checked={o.valor === valor}
          onClick={() => aoMudar(o.valor)}
          className={cn(
            "rounded-xl px-3.5 py-2 text-sm font-semibold transition",
            o.valor === valor ? "bg-white text-cacau shadow-sm" : "text-cacau-2 hover:text-cacau",
          )}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

export function Esqueleto({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-cacau/8", className)} />;
}
