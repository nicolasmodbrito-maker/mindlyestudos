"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarOff, Check, Loader2, RefreshCw, Trash, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Block } from "@/lib/data";
import { WEEKDAYS, type BookingRules, type WeekHours } from "@/lib/settings-defaults";
import { fmtFullDate, fmtTime, todayLocal } from "@/lib/time";
import {
  createBlockAction,
  deleteBlockAction,
  disconnectGoogleAction,
  resyncGoogleAction,
  saveHoursAction,
  saveRulesAction,
  updateGoogleAction,
} from "@/app/admin/actions";

function SaveBar({ state, onSave, error }: { state: "idle" | "saving" | "saved"; onSave: () => void; error?: string | null }) {
  return (
    <div className="mt-5 flex items-center justify-end gap-3">
      {error && <span className="text-sm text-rose-700">{error}</span>}
      {state === "saved" && (
        <span className="inline-flex items-center gap-1 text-sm text-emerald-700">
          <Check className="size-4" /> Salvo
        </span>
      )}
      <Button type="button" onClick={onSave} disabled={state === "saving"}>
        {state === "saving" && <Loader2 className="animate-spin" />} Salvar
      </Button>
    </div>
  );
}

function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-border bg-porcelain px-4 py-3.5">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-taupe">{hint}</span>}
      </span>
      <span className="relative mt-0.5 shrink-0">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="block h-6 w-11 rounded-full bg-stone-300 transition-colors peer-checked:bg-emerald-600 peer-focus-visible:ring-3 peer-focus-visible:ring-gold/40" />
        <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

/* ───────────────────────────── Horário de funcionamento */
export function HoursForm({ initial }: { initial: WeekHours }) {
  const router = useRouter();
  const [hours, setHours] = React.useState<WeekHours>(initial);
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = React.useState<string | null>(null);
  const order = ["2", "3", "4", "5", "6", "0", "1"] as const;

  const set = (k: keyof WeekHours, v: WeekHours[keyof WeekHours]) => {
    setHours((h) => ({ ...h, [k]: v }));
    setState("idle");
  };

  const save = async () => {
    setState("saving");
    setError(null);
    const r = await saveHoursAction(hours);
    if (!r.ok) {
      setError(r.error);
      return setState("idle");
    }
    setState("saved");
    router.refresh();
  };

  return (
    <div>
      <ul className="grid gap-2">
        {order.map((k) => {
          const h = hours[k];
          return (
            <li key={k} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-porcelain px-4 py-2.5">
              <label className="flex w-36 cursor-pointer items-center gap-2.5 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={!!h}
                  onChange={(e) => set(k, e.target.checked ? { open: "08:00", close: "18:00" } : null)}
                  className="size-4 accent-[#b08a55]"
                />
                {WEEKDAYS[Number(k)]}
              </label>
              {h ? (
                <div className="flex items-center gap-2 text-sm">
                  <Input type="time" value={h.open} onChange={(e) => set(k, { ...h, open: e.target.value })} className="h-9 w-28" aria-label="Abre" />
                  <span className="text-taupe">às</span>
                  <Input type="time" value={h.close} onChange={(e) => set(k, { ...h, close: e.target.value })} className="h-9 w-28" aria-label="Fecha" />
                </div>
              ) : (
                <span className="text-sm text-taupe">Fechado</span>
              )}
            </li>
          );
        })}
      </ul>
      <SaveBar state={state} onSave={save} error={error} />
    </div>
  );
}

/* ───────────────────────────── Regras do agendamento online */
export function RulesForm({ initial }: { initial: BookingRules }) {
  const router = useRouter();
  const [rules, setRules] = React.useState<BookingRules>(initial);
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = React.useState<string | null>(null);
  const set = <K extends keyof BookingRules>(k: K, v: BookingRules[K]) => {
    setRules((r) => ({ ...r, [k]: v }));
    setState("idle");
  };
  const save = async () => {
    setState("saving");
    setError(null);
    const r = await saveRulesAction(rules);
    if (!r.ok) {
      setError(r.error);
      return setState("idle");
    }
    setState("saved");
    router.refresh();
  };
  const num = (k: "slotInterval" | "capacity" | "minNoticeHours" | "maxDaysAhead", label: string, suffix: string, min: number, step = 1) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`r-${k}`}>{label}</Label>
      <div className="flex items-center gap-2">
        <Input id={`r-${k}`} type="number" min={min} step={step} value={rules[k]} onChange={(e) => set(k, Number(e.target.value))} className="w-24" />
        <span className="text-sm text-taupe">{suffix}</span>
      </div>
    </div>
  );
  return (
    <div className="grid gap-3">
      <Switch
        checked={rules.onlineBooking}
        onChange={(v) => set("onlineBooking", v)}
        label="Agendamento online ligado"
        hint="Desligado, o site leva as clientes direto para o WhatsApp."
      />
      <Switch
        checked={rules.autoConfirm}
        onChange={(v) => set("autoConfirm", v)}
        label="Confirmar automaticamente"
        hint="Se desligado, os pedidos do site entram como “Aguardando” até você confirmar."
      />
      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-5">
        {num("slotInterval", "Intervalo entre horários", "min", 5, 5)}
        {num("capacity", "Atendimentos simultâneos", "pessoa(s)", 1)}
        {num("minNoticeHours", "Antecedência mínima", "horas", 0)}
        {num("maxDaysAhead", "Agenda aberta por", "dias", 1)}
      </div>
      <SaveBar state={state} onSave={save} error={error} />
    </div>
  );
}

/* ───────────────────────────── Folgas e bloqueios */
export function BlocksManager({ blocks }: { blocks: Block[] }) {
  const router = useRouter();
  const [date, setDate] = React.useState(todayLocal());
  const [endDate, setEndDate] = React.useState("");
  const [allDay, setAllDay] = React.useState(true);
  const [start, setStart] = React.useState("12:00");
  const [end, setEnd] = React.useState("13:00");
  const [reason, setReason] = React.useState("");
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const add = async () => {
    setBusy("add");
    setError(null);
    const r = await createBlockAction({ date, endDate: endDate || undefined, allDay, start, end, reason });
    setBusy(null);
    if (!r.ok) return setError(r.error);
    setReason("");
    setEndDate("");
    router.refresh();
  };

  const remove = async (id: number) => {
    setBusy(String(id));
    await deleteBlockAction(id);
    setBusy(null);
    router.refresh();
  };

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 rounded-2xl border border-border bg-porcelain p-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="bl-date">{allDay ? "De" : "Dia"}</Label>
            <Input id="bl-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          {allDay ? (
            <div className="grid gap-1.5">
              <Label htmlFor="bl-end-date">Até (opcional)</Label>
              <Input id="bl-end-date" type="date" value={endDate} min={date} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div className="grid gap-1.5">
                <Label htmlFor="bl-start">Das</Label>
                <Input id="bl-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="bl-end">Às</Label>
                <Input id="bl-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
              </div>
            </div>
          )}
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} className="size-4 accent-[#b08a55]" />
          Dia inteiro (folga, feriado, viagem)
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Motivo (ex.: feriado, curso, almoço)" />
          <Button type="button" onClick={add} disabled={busy === "add"} className="shrink-0">
            {busy === "add" ? <Loader2 className="animate-spin" /> : <CalendarOff />} Bloquear
          </Button>
        </div>
        {error && <p className="text-sm text-rose-700">{error}</p>}
      </div>
      {blocks.length > 0 && (
        <ul className="divide-y divide-espresso/6 rounded-2xl border border-border">
          {blocks.map((b) => {
            const sameDay = fmtFullDate(b.start_at) === fmtFullDate(new Date(Date.parse(b.end_at) - 1));
            const allDayBlock = fmtTime(b.start_at) === "00:00" && fmtTime(b.end_at) === "00:00";
            return (
              <li key={b.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                <CalendarOff className="size-4 shrink-0 text-taupe" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{b.reason || "Bloqueado"}</span>
                  <span className="text-xs text-taupe">
                    {allDayBlock
                      ? sameDay
                        ? `${fmtFullDate(b.start_at)} · dia inteiro`
                        : `${fmtFullDate(b.start_at)} até ${fmtFullDate(new Date(Date.parse(b.end_at) - 1))}`
                      : `${fmtFullDate(b.start_at)} · ${fmtTime(b.start_at)} às ${fmtTime(b.end_at)}`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => remove(b.id)}
                  className="grid size-8 cursor-pointer place-items-center rounded-full text-rose-700 hover:bg-rose-50"
                  aria-label="Remover bloqueio"
                >
                  {busy === String(b.id) ? <Loader2 className="size-4 animate-spin" /> : <Trash className="size-4" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ───────────────────────────── Google Agenda (conectado) */
export function GoogleConnected({
  email,
  calendarId,
  blockBusy,
  connectedAt,
  lastSyncAt,
  lastError,
}: {
  email: string;
  calendarId: string;
  blockBusy: boolean;
  connectedAt: string;
  lastSyncAt?: string | null;
  lastError?: string | null;
}) {
  const router = useRouter();
  const [cal, setCal] = React.useState(calendarId);
  const [busyToggle, setBusyToggle] = React.useState(blockBusy);
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle");
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [working, setWorking] = React.useState<"sync" | "off" | null>(null);

  const save = async () => {
    setState("saving");
    const r = await updateGoogleAction({ calendarId: cal, blockBusy: busyToggle });
    setState(r.ok ? "saved" : "idle");
    if (!r.ok) setMsg({ ok: false, text: r.error });
    router.refresh();
  };
  const sync = async () => {
    setWorking("sync");
    const r = await resyncGoogleAction();
    setWorking(null);
    setMsg(r.ok ? { ok: true, text: `${r.data?.synced ?? 0} agendamento(s) sincronizado(s).` } : { ok: false, text: r.error });
    router.refresh();
  };
  const disconnect = async () => {
    if (!confirm("Desconectar o Google Agenda? Os eventos já criados continuam na sua agenda.")) return;
    setWorking("off");
    await disconnectGoogleAction();
    setWorking(null);
    router.refresh();
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        <Check className="size-4" />
        <span>
          Conectado como <b>{email || "sua conta Google"}</b> desde {fmtFullDate(connectedAt)}
          {lastSyncAt ? ` · última sincronização ${fmtFullDate(lastSyncAt)} ${fmtTime(lastSyncAt)}` : ""}
        </span>
      </div>
      {lastError && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
          Último erro do Google: {lastError}. Se persistir, desconecte e conecte de novo.
        </p>
      )}
      <Switch
        checked={busyToggle}
        onChange={(v) => {
          setBusyToggle(v);
          setState("idle");
        }}
        label="Compromissos pessoais bloqueiam o site"
        hint="Se você marcar algo na sua agenda (médico, escola…), esse horário some do agendamento online."
      />
      <div className="grid gap-1.5">
        <Label htmlFor="g-cal">Agenda usada</Label>
        <Input id="g-cal" value={cal} onChange={(e) => (setCal(e.target.value), setState("idle"))} placeholder="primary" />
        <span className="text-xs text-taupe">“primary” é a agenda principal da conta. Para usar outra, cole o ID dela (Configurações da agenda no Google).</span>
      </div>
      {msg && <p className={cn("rounded-xl px-4 py-3 text-sm", msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-800")}>{msg.text}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={disconnect} disabled={!!working} className="text-rose-700">
          {working === "off" ? <Loader2 className="animate-spin" /> : <Unplug />} Desconectar
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={sync} disabled={!!working} className="ml-auto">
          {working === "sync" ? <Loader2 className="animate-spin" /> : <RefreshCw />} Sincronizar agora
        </Button>
        <Button type="button" size="sm" onClick={save} disabled={state === "saving"}>
          {state === "saving" ? <Loader2 className="animate-spin" /> : state === "saved" ? <Check /> : null} Salvar
        </Button>
      </div>
    </div>
  );
}
