"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Booking } from "@/lib/data";
import { MESSAGES, waTo } from "@/lib/admin-shared";
import { WhatsAppIcon } from "@/components/site/icons";
import { setBookingStatusAction } from "@/app/admin/actions";
import { useBookingEditor } from "./booking-editor";

/** Qualquer linha/cartão clicável que abre o agendamento no editor. */
export function OpenBooking({
  booking,
  className,
  children,
  style,
}: {
  booking: Booking;
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  const { open } = useBookingEditor();
  return (
    <button type="button" onClick={() => open(booking)} className={cn("cursor-pointer text-left", className)} style={style}>
      {children}
    </button>
  );
}

/** Abre um agendamento automaticamente (links de notificação: /admin/agendamentos?id=…). */
export function AutoOpenBooking({ booking }: { booking: Booking | null }) {
  const { open } = useBookingEditor();
  const done = React.useRef(false);
  React.useEffect(() => {
    if (booking && !done.current) {
      done.current = true;
      open(booking);
    }
  }, [booking, open]);
  return null;
}

export function ConfirmButton({ id, className }: { id: string; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await setBookingStatusAction(id, "confirmed");
        router.refresh();
      }}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-espresso px-4 text-xs font-semibold text-ivory transition-colors hover:bg-cocoa disabled:opacity-60",
        className,
      )}
    >
      {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Confirmar
    </button>
  );
}

export function WaConfirmButton({ booking, kind = "confirm", label, className }: { booking: Booking; kind?: "confirm" | "reminder"; label?: string; className?: string }) {
  return (
    <a
      href={waTo(booking.customer_phone, MESSAGES[kind](booking))}
      target="_blank"
      rel="noopener"
      aria-label={label || "Enviar mensagem no WhatsApp"}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border border-whatsapp/30 bg-whatsapp/8 px-3 text-xs font-semibold text-[#137a3c] transition-colors hover:bg-whatsapp/15",
        className,
      )}
    >
      <WhatsAppIcon className="size-3.5" /> {label ?? "WhatsApp"}
    </a>
  );
}

export function CopyField({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <div className="flex items-center gap-2 rounded-xl border border-border bg-white/70 p-1.5 pl-3">
      <code className="min-w-0 flex-1 truncate text-xs text-cocoa" title={value}>
        {value}
      </code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(value).catch(() => {});
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-espresso px-3 text-xs font-semibold text-ivory"
        aria-label={label ?? "Copiar"}
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}

/** Mensagem de retorno vinda da URL (?google=conectado etc.). */
export function Flash({ tone, children }: { tone: "ok" | "error" | "info"; children: React.ReactNode }) {
  const [show, setShow] = React.useState(true);
  if (!show) return null;
  return (
    <div
      role="status"
      className={cn(
        "mb-6 flex items-start justify-between gap-4 rounded-2xl px-5 py-4 text-sm",
        tone === "ok" && "bg-emerald-50 text-emerald-900",
        tone === "error" && "bg-rose-50 text-rose-900",
        tone === "info" && "bg-cream text-cocoa",
      )}
    >
      <div>{children}</div>
      <button type="button" className="cursor-pointer text-xs underline" onClick={() => setShow(false)}>
        fechar
      </button>
    </div>
  );
}
