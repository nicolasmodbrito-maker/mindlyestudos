"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  CalendarClock,
  Check,
  CircleCheck,
  Clock,
  Loader2,
  MessageCircle,
  Pencil,
  Phone,
  Trash,
  UserRound,
  UserX,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { WhatsAppIcon } from "@/components/site/icons";
import { cn } from "@/lib/utils";
import type { Booking } from "@/lib/data";
import { MESSAGES, STATUS_LABEL, waTo, type BookingStatus } from "@/lib/admin-shared";
import { fmtDuration, fmtLongDate, fmtMoney, fmtTime, todayLocal, zonedParts } from "@/lib/time";
import { formatPhone } from "@/lib/phone";
import {
  adminSlotsAction,
  deleteBookingAction,
  saveBookingAction,
  setBookingStatusAction,
  type BookingInput,
} from "@/app/admin/actions";

export type ServiceLite = { id: number; category: string; name: string; duration: number; price: number | null; active: boolean };

type Defaults = { date?: string; time?: string; customerName?: string; customerPhone?: string };
type Ctx = { open: (booking?: Booking, defaults?: Defaults) => void };
const EditorContext = React.createContext<Ctx | null>(null);

export function useBookingEditor() {
  const ctx = React.useContext(EditorContext);
  if (!ctx) throw new Error("BookingEditorProvider ausente");
  return ctx;
}

export function BookingEditorProvider({ children, services }: { children: React.ReactNode; services: ServiceLite[] }) {
  const [state, setState] = React.useState<{ open: boolean; booking?: Booking; defaults?: Defaults; key: number }>({
    open: false,
    key: 0,
  });
  const open = React.useCallback((booking?: Booking, defaults?: Defaults) => {
    setState((s) => ({ open: true, booking, defaults, key: s.key + 1 }));
  }, []);
  return (
    <EditorContext.Provider value={{ open }}>
      {children}
      <Dialog open={state.open} onOpenChange={(o) => setState((s) => ({ ...s, open: o }))}>
        <DialogContent side="right" className="w-full p-0 sm:max-w-lg">
          <BookingPanel
            key={state.key}
            booking={state.booking}
            defaults={state.defaults}
            services={services}
            onClose={() => setState((s) => ({ ...s, open: false }))}
          />
        </DialogContent>
      </Dialog>
    </EditorContext.Provider>
  );
}

const STATUS_BADGE: Record<BookingStatus, "pending" | "confirmed" | "completed" | "cancelled" | "no_show"> = {
  pending: "pending",
  confirmed: "confirmed",
  completed: "completed",
  cancelled: "cancelled",
  no_show: "no_show",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <Badge variant={STATUS_BADGE[status]}>{STATUS_LABEL[status]}</Badge>;
}

function BookingPanel({
  booking,
  defaults,
  services,
  onClose,
}: {
  booking?: Booking;
  defaults?: Defaults;
  services: ServiceLite[];
  onClose: () => void;
}) {
  const [editing, setEditing] = React.useState(!booking);
  return editing ? (
    <BookingForm booking={booking} defaults={defaults} services={services} onDone={onClose} onCancel={() => (booking ? setEditing(false) : onClose())} />
  ) : (
    <BookingDetails booking={booking!} onEdit={() => setEditing(true)} onClose={onClose} />
  );
}

/* ───────────────────────────────────────────── Detalhes + ações rápidas */
function BookingDetails({ booking: b, onEdit, onClose }: { booking: Booking; onEdit: () => void; onClose: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const status = b.status as BookingStatus;
  const duration = Math.round((Date.parse(b.end_at) - Date.parse(b.start_at)) / 60000);
  const [openedAt] = React.useState(() => Date.now());
  const past = Date.parse(b.start_at) < openedAt;

  const setStatus = async (s: BookingStatus) => {
    setBusy(s);
    setError(null);
    const r = await setBookingStatusAction(b.id, s);
    setBusy(null);
    if (!r.ok) return setError(r.error);
    router.refresh();
    onClose();
  };

  const remove = async () => {
    if (!confirm("Excluir este agendamento definitivamente?")) return;
    setBusy("delete");
    await deleteBookingAction(b.id);
    setBusy(null);
    router.refresh();
    onClose();
  };

  const wa = (msg: string) => window.open(waTo(b.customer_phone, msg), "_blank", "noopener");

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-6 pt-6 pr-16 pb-5">
        <StatusBadge status={status} />
        <DialogTitle className="mt-3 font-serif text-3xl leading-tight">{b.customer_name}</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-taupe">{b.service_name}</DialogDescription>
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-6 py-5" data-lenis-prevent>
        <dl className="grid gap-4 text-sm">
          <div className="flex items-start gap-3">
            <CalendarClock className="mt-0.5 size-4 text-gold" />
            <div>
              <dt className="sr-only">Quando</dt>
              <dd className="font-medium first-letter:uppercase">{fmtLongDate(b.start_at)}</dd>
              <dd className="text-taupe">
                {fmtTime(b.start_at)} – {fmtTime(b.end_at)} · {fmtDuration(duration)}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 size-4 text-gold" />
            <div>
              <dt className="sr-only">WhatsApp</dt>
              <dd>
                <a className="font-medium hover:underline" href={`tel:+${b.customer_phone}`}>
                  {formatPhone(b.customer_phone)}
                </a>
              </dd>
            </div>
          </div>
          {b.price_cents != null && (
            <div className="flex items-start gap-3">
              <span className="mt-0.5 w-4 text-center text-xs font-bold text-gold">R$</span>
              <dd>{fmtMoney(b.price_cents)}</dd>
            </div>
          )}
          {b.notes && (
            <div className="rounded-xl bg-cream/70 p-3">
              <dt className="text-[0.65rem] font-semibold tracking-[0.18em] text-taupe uppercase">Observação da cliente</dt>
              <dd className="mt-1 whitespace-pre-wrap">{b.notes}</dd>
            </div>
          )}
          {b.internal_notes && (
            <div className="rounded-xl border border-dashed border-border p-3">
              <dt className="text-[0.65rem] font-semibold tracking-[0.18em] text-taupe uppercase">Anotação interna</dt>
              <dd className="mt-1 whitespace-pre-wrap">{b.internal_notes}</dd>
            </div>
          )}
          <p className="text-xs text-taupe">
            {b.source === "site" ? "Agendado pelo site" : "Criado no painel"} em {fmtLongDate(b.created_at)} às {fmtTime(b.created_at)}
            {b.google_event_id ? " · no Google Agenda ✓" : ""}
          </p>
        </dl>

        <p className="mt-7 text-[0.65rem] font-semibold tracking-[0.18em] text-taupe uppercase">Status</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {status !== "confirmed" && status !== "completed" && (
            <Button variant="default" onClick={() => setStatus("confirmed")} disabled={!!busy}>
              {busy === "confirmed" ? <Loader2 className="animate-spin" /> : <Check />} Confirmar
            </Button>
          )}
          {status !== "completed" && past && (
            <Button variant="outline" onClick={() => setStatus("completed")} disabled={!!busy}>
              {busy === "completed" ? <Loader2 className="animate-spin" /> : <CircleCheck />} Concluído
            </Button>
          )}
          {status !== "no_show" && past && (
            <Button variant="outline" onClick={() => setStatus("no_show")} disabled={!!busy}>
              <UserX /> Faltou
            </Button>
          )}
          {status !== "cancelled" && (
            <Button variant="outline" className="text-rose-700" onClick={() => setStatus("cancelled")} disabled={!!busy}>
              {busy === "cancelled" ? <Loader2 className="animate-spin" /> : <Ban />} Cancelar
            </Button>
          )}
          {(status === "cancelled" || status === "no_show" || status === "completed") && (
            <Button variant="outline" onClick={() => setStatus("pending")} disabled={!!busy}>
              Reabrir
            </Button>
          )}
        </div>

        <p className="mt-7 text-[0.65rem] font-semibold tracking-[0.18em] text-taupe uppercase">Mensagem no WhatsApp</p>
        <div className="mt-2 grid gap-2">
          {[
            { k: "confirm", label: "Enviar confirmação", msg: MESSAGES.confirm(b) },
            { k: "reminder", label: "Enviar lembrete", msg: MESSAGES.reminder(b) },
            { k: "reschedule", label: "Pedir para remarcar", msg: MESSAGES.reschedule(b) },
            ...(status === "cancelled" ? [{ k: "cancel", label: "Avisar cancelamento", msg: MESSAGES.cancel(b) }] : []),
            ...(status === "completed" ? [{ k: "thanks", label: "Agradecer e pedir avaliação", msg: MESSAGES.thanks(b) }] : []),
          ].map((m) => (
            <button
              key={m.k}
              type="button"
              onClick={() => wa(m.msg)}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-porcelain px-4 py-3 text-left text-sm transition-colors hover:border-whatsapp/40 hover:bg-whatsapp/5"
            >
              <WhatsAppIcon className="size-4 shrink-0 text-whatsapp" />
              <span className="flex-1">{m.label}</span>
              <MessageCircle className="size-3.5 text-taupe" />
            </button>
          ))}
        </div>
        {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      </div>
      <div className="flex items-center gap-2 border-t border-border bg-porcelain px-6 py-4">
        <Button variant="ghost" size="icon" onClick={remove} aria-label="Excluir" className="text-rose-700">
          {busy === "delete" ? <Loader2 className="animate-spin" /> : <Trash />}
        </Button>
        <Button className="ml-auto" variant="outline" onClick={onEdit}>
          <Pencil /> Editar / remarcar
        </Button>
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────── Formulário (novo / editar) */
function BookingForm({
  booking,
  defaults,
  services,
  onDone,
  onCancel,
}: {
  booking?: Booking;
  defaults?: Defaults;
  services: ServiceLite[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const router = useRouter();
  const startParts = booking ? zonedParts(booking.start_at) : null;
  const initialService = booking?.service_id ? services.find((s) => s.id === booking.service_id) : undefined;
  const [serviceId, setServiceId] = React.useState<string>(
    booking ? (initialService ? String(initialService.id) : "custom") : "",
  );
  const [customService, setCustomService] = React.useState(booking && !initialService ? booking.service_name : "");
  const [name, setName] = React.useState(booking?.customer_name ?? defaults?.customerName ?? "");
  const [phone, setPhone] = React.useState(
    booking ? formatPhone(booking.customer_phone) : defaults?.customerPhone ? formatPhone(defaults.customerPhone) : "",
  );
  const [date, setDate] = React.useState(startParts?.date ?? defaults?.date ?? todayLocal());
  const [time, setTime] = React.useState(startParts?.time ?? defaults?.time ?? "");
  const [duration, setDuration] = React.useState<number>(
    booking ? Math.round((Date.parse(booking.end_at) - Date.parse(booking.start_at)) / 60000) : 60,
  );
  const [status, setStatus] = React.useState<BookingStatus>((booking?.status as BookingStatus) ?? "confirmed");
  const [price, setPrice] = React.useState(booking?.price_cents != null ? (booking.price_cents / 100).toFixed(2).replace(".", ",") : "");
  const [notes, setNotes] = React.useState(booking?.notes ?? "");
  const [internal, setInternal] = React.useState(booking?.internal_notes ?? "");
  const [slotData, setSlotData] = React.useState<{ key: string; slots: string[] } | null>(null);
  const slotKey = `${date}|${duration}`;
  const slots = slotData?.key === slotKey ? slotData.slots : null;
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<{ msg: string; conflict?: boolean } | null>(null);

  const grouped = React.useMemo(() => {
    const m = new Map<string, ServiceLite[]>();
    services.forEach((s) => m.set(s.category, [...(m.get(s.category) ?? []), s]));
    return Array.from(m.entries());
  }, [services]);

  const pickService = (v: string) => {
    setServiceId(v);
    const s = services.find((x) => String(x.id) === v);
    if (s) {
      setDuration(s.duration);
      if (s.price != null && !price) setPrice((s.price / 100).toFixed(2).replace(".", ","));
    }
  };

  React.useEffect(() => {
    let alive = true;
    const key = `${date}|${duration}`;
    adminSlotsAction(date, duration, booking?.id).then((r) => alive && setSlotData({ key, slots: r }));
    return () => {
      alive = false;
    };
  }, [date, duration, booking?.id]);

  const save = async (force = false) => {
    setSaving(true);
    setError(null);
    const s = services.find((x) => String(x.id) === serviceId);
    const priceNum = price.trim() ? Math.round(Number(price.replace(/\./g, "").replace(",", ".")) * 100) : null;
    const input: BookingInput = {
      id: booking?.id,
      serviceId: s?.id ?? null,
      serviceName: s?.name ?? customService,
      customerName: name,
      customerPhone: phone,
      date,
      time,
      duration,
      status,
      notes,
      internalNotes: internal,
      priceCents: priceNum != null && Number.isFinite(priceNum) ? priceNum : null,
      force,
    };
    const r = await saveBookingAction(input);
    setSaving(false);
    if (!r.ok) return setError({ msg: r.error, conflict: r.conflict });
    router.refresh();
    onDone();
  };

  const valid = name.trim().length >= 2 && phone.replace(/\D/g, "").length >= 10 && (serviceId !== "" && (serviceId !== "custom" || customService.trim())) && /^\d{2}:\d{2}$/.test(time);

  return (
    <form
      className="flex h-full flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) save();
      }}
    >
      <div className="border-b border-border px-6 pt-6 pr-16 pb-5">
        <DialogTitle className="font-serif text-3xl">{booking ? "Editar agendamento" : "Novo agendamento"}</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-taupe">
          {booking ? "Ajuste os dados ou remarque o horário." : "Para clientes que marcaram pelo WhatsApp, telefone ou pessoalmente."}
        </DialogDescription>
      </div>
      <div className="scroll-thin grid min-h-0 flex-1 content-start gap-4 overflow-y-auto px-6 py-5" data-lenis-prevent>
        <div className="grid gap-1.5">
          <Label htmlFor="f-name">
            <UserRound className="mr-1 inline size-3" /> Cliente
          </Label>
          <Input id="f-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" required />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-phone">WhatsApp</Label>
          <Input id="f-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(62) 9 0000-0000" required />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-service">Serviço</Label>
          <Select id="f-service" value={serviceId} onChange={(e) => pickService(e.target.value)} required>
            <option value="" disabled>
              Escolha o serviço
            </option>
            {grouped.map(([cat, list]) => (
              <optgroup key={cat} label={cat}>
                {list.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · {fmtDuration(s.duration)}
                    {s.active ? "" : " (oculto no site)"}
                  </option>
                ))}
              </optgroup>
            ))}
            <option value="custom">Outro (digitar)</option>
          </Select>
          {serviceId === "custom" && (
            <Input value={customService} onChange={(e) => setCustomService(e.target.value)} placeholder="Ex.: Manicure + spa dos pés" />
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="f-date">Data</Label>
            <Input id="f-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="f-duration">Duração (min)</Label>
            <Input id="f-duration" type="number" min={5} step={5} value={duration} onChange={(e) => setDuration(Number(e.target.value) || 0)} />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-time">
            <Clock className="mr-1 inline size-3" /> Horário
          </Label>
          <div className="flex items-center gap-2">
            <Input id="f-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-36" required />
            <span className="text-xs text-taupe">ou escolha um horário livre:</span>
          </div>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {slots === null ? (
              <Loader2 className="size-4 animate-spin text-taupe" />
            ) : slots.length === 0 ? (
              <span className="text-xs text-taupe">Nenhum horário livre nesse dia (você ainda pode digitar um encaixe).</span>
            ) : (
              slots.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTime(t)}
                  className={cn(
                    "h-8 cursor-pointer rounded-lg border px-2.5 text-xs font-medium tabular-nums transition-colors",
                    t === time ? "border-gold bg-gold text-white" : "border-border bg-porcelain hover:border-espresso/30",
                  )}
                >
                  {t}
                </button>
              ))
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="f-status">Status</Label>
            <Select id="f-status" value={status} onChange={(e) => setStatus(e.target.value as BookingStatus)}>
              {(Object.keys(STATUS_LABEL) as BookingStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="f-price">Valor (R$)</Label>
            <Input id="f-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="opcional" />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-notes">Observação da cliente</Label>
          <Textarea id="f-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-internal">Anotação interna (só você vê)</Label>
          <Textarea id="f-internal" rows={2} value={internal} onChange={(e) => setInternal(e.target.value)} placeholder="Ex.: prefere formato amendoado, alérgica a…" />
        </div>
        {error && (
          <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error.msg}
            {error.conflict && (
              <Button type="button" size="sm" variant="destructive" className="mt-3 w-full" onClick={() => save(true)}>
                Salvar como encaixe
              </Button>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 border-t border-border bg-porcelain px-6 py-4">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Voltar
        </Button>
        <Button type="submit" className="ml-auto min-w-36" disabled={!valid || saving}>
          {saving ? <Loader2 className="animate-spin" /> : <Check />} Salvar
        </Button>
      </div>
    </form>
  );
}
