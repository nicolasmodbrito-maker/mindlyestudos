"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, Check, Loader2, Phone } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { WhatsAppIcon } from "@/components/site/icons";
import type { Booking, CustomerRow } from "@/lib/data";
import { formatPhone } from "@/lib/phone";
import { fmtFullDate, fmtShortDate, fmtTime } from "@/lib/time";
import { MESSAGES, STATUS_DOT, type BookingStatus } from "@/lib/admin-shared";
import { customerHistoryAction, saveCustomerNotesAction } from "@/app/admin/actions";
import { useBookingEditor, StatusBadge } from "./booking-editor";
import { waTo } from "@/lib/admin-shared";
import { cn } from "@/lib/utils";

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function CustomersView({ customers }: { customers: CustomerRow[] }) {
  const [current, setCurrent] = React.useState<CustomerRow | null>(null);
  if (customers.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-espresso/15 px-6 py-16 text-center text-sm text-taupe">
        As clientes entram aqui automaticamente a cada agendamento (pelo site ou pelo painel).
      </div>
    );
  }
  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {customers.map((c) => (
          <li key={c.phone}>
            <button
              type="button"
              onClick={() => setCurrent(c)}
              className="flex w-full cursor-pointer items-center gap-4 rounded-3xl border border-espresso/8 bg-[#fffdfb] p-4 text-left transition-colors hover:border-gold/50"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-cream font-serif text-lg text-cocoa">{initials(c.name)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{c.name}</span>
                <span className="block text-xs text-taupe">{formatPhone(c.phone)}</span>
                <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[0.7rem] text-cocoa">
                  <span>
                    <b>{c.visits}</b> {c.visits === 1 ? "visita" : "visitas"}
                  </span>
                  {c.next_visit && <span className="font-semibold text-emerald-700">Próx.: {fmtShortDate(c.next_visit)}</span>}
                  {!c.next_visit && c.last_visit && <span>Última: {fmtShortDate(c.last_visit)}</span>}
                  {c.cancelled > 0 && <span className="text-rose-700">{c.cancelled} canc./faltas</span>}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={!!current} onOpenChange={(o) => !o && setCurrent(null)}>
        <DialogContent side="right" className="w-full p-0 sm:max-w-lg">
          {current && <CustomerPanel key={current.phone} c={current} onClose={() => setCurrent(null)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function CustomerPanel({ c, onClose }: { c: CustomerRow; onClose: () => void }) {
  const router = useRouter();
  const editor = useBookingEditor();
  const [notes, setNotes] = React.useState(c.notes);
  const [saved, setSaved] = React.useState<"idle" | "saving" | "saved">("idle");
  const [history, setHistory] = React.useState<Booking[] | null>(null);

  React.useEffect(() => {
    customerHistoryAction(c.phone).then(setHistory);
  }, [c.phone]);

  const saveNotes = async () => {
    setSaved("saving");
    await saveCustomerNotesAction(c.phone, notes);
    setSaved("saved");
    router.refresh();
  };

  const first = c.name.split(" ")[0];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-border px-6 pt-6 pr-16 pb-5">
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-cream font-serif text-xl text-cocoa">{initials(c.name)}</span>
          <div className="min-w-0">
            <DialogTitle className="truncate font-serif text-3xl leading-tight">{c.name}</DialogTitle>
            <DialogDescription className="text-sm text-taupe">Cliente desde {fmtFullDate(c.first_seen)}</DialogDescription>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          {[
            { n: c.visits, l: c.visits === 1 ? "visita" : "visitas" },
            { n: c.upcoming, l: "agendado(s)" },
            { n: c.cancelled, l: "canc./faltas" },
          ].map((s) => (
            <div key={s.l} className="rounded-2xl bg-cream/60 py-2.5">
              <span className="block text-xl font-semibold">{s.n}</span>
              <span className="text-[0.68rem] text-taupe">{s.l}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild variant="whatsapp" size="sm">
            <a href={waTo(c.phone, MESSAGES.free({ customer_name: c.name, customer_phone: c.phone, service_name: "", start_at: new Date().toISOString() }))} target="_blank" rel="noopener">
              <WhatsAppIcon /> Conversar
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={`tel:+${c.phone}`}>
              <Phone /> Ligar
            </a>
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => {
              onClose();
              setTimeout(() => editor.open(undefined, { customerName: c.name, customerPhone: c.phone }), 200);
            }}
          >
            <CalendarPlus /> Agendar
          </Button>
        </div>
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-6 py-5" data-lenis-prevent>
        <label htmlFor="c-notes" className="text-[0.65rem] font-semibold tracking-[0.18em] text-taupe uppercase">
          Ficha da cliente (só você vê)
        </label>
        <Textarea
          id="c-notes"
          className="mt-2"
          rows={4}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setSaved("idle");
          }}
          placeholder={`Preferências da ${first}: formato e cor preferidos, alergias, aniversário…`}
        />
        <div className="mt-2 flex justify-end">
          <Button size="sm" variant="outline" onClick={saveNotes} disabled={saved === "saving" || notes === c.notes}>
            {saved === "saving" ? <Loader2 className="animate-spin" /> : saved === "saved" ? <Check /> : null}
            {saved === "saved" ? "Salvo" : "Salvar ficha"}
          </Button>
        </div>

        <p className="mt-6 text-[0.65rem] font-semibold tracking-[0.18em] text-taupe uppercase">Histórico</p>
        {history === null ? (
          <Loader2 className="mt-3 size-5 animate-spin text-taupe" />
        ) : history.length === 0 ? (
          <p className="mt-3 text-sm text-taupe">Nenhum agendamento ainda.</p>
        ) : (
          <ul className="mt-2 divide-y divide-espresso/6">
            {history.map((b) => (
              <li key={b.id}>
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center gap-3 py-3 text-left"
                  onClick={() => {
                    onClose();
                    setTimeout(() => editor.open(b), 200);
                  }}
                >
                  <span className={cn("size-2 shrink-0 rounded-full", STATUS_DOT[b.status as BookingStatus])} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{b.service_name}</span>
                    <span className="text-xs text-taupe tabular-nums">
                      {fmtFullDate(b.start_at)} · {fmtTime(b.start_at)}
                    </span>
                  </span>
                  <StatusBadge status={b.status as BookingStatus} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
