import "server-only";
import { ACTIVE_STATUSES, getSettings, listBlocks, listBookings } from "./data";
import { googleBusy } from "./google";
import { addDays, minutesOf, timeOf, todayLocal, weekdayOf, zonedToUtc } from "./time";
import type { Settings } from "./settings-defaults";

export type Slot = { time: string; start: string; end: string };

type Interval = { start: number; end: number };

function overlaps(a: Interval, b: Interval) {
  return a.start < b.end && b.start < a.end;
}

export function dayIsOpen(settings: Settings, date: string) {
  const h = settings.hours[String(weekdayOf(date)) as keyof Settings["hours"]];
  return h && minutesOf(h.close) > minutesOf(h.open) ? h : null;
}

/** Datas (YYYY-MM-DD) em que o studio abre, dentro da janela de agendamento online. */
export function bookableDates(settings: Settings, now = new Date()) {
  const today = todayLocal(now);
  const out: string[] = [];
  for (let i = 0; i <= settings.rules.maxDaysAhead; i++) {
    const d = addDays(today, i);
    const h = dayIsOpen(settings, d);
    if (!h) continue;
    // Hoje só entra se ainda der tempo de marcar algo antes de fechar.
    if (i === 0 && zonedToUtc(d, h.close).getTime() - settings.rules.minNoticeHours * 3600_000 <= now.getTime() + 60 * 60_000) continue;
    out.push(d);
  }
  return out;
}

/**
 * Horários livres para um serviço numa data. Considera horário de funcionamento,
 * agendamentos ativos (respeitando a capacidade), bloqueios, compromissos do
 * Google Agenda e a antecedência mínima.
 */
export async function availableSlots(
  date: string,
  durationMin: number,
  opts: { settings?: Settings; ignoreBookingId?: string; ignoreNotice?: boolean } = {},
): Promise<Slot[]> {
  const settings = opts.settings ?? (await getSettings());
  const hours = dayIsOpen(settings, date);
  if (!hours) return [];

  const dayStart = zonedToUtc(date, "00:00");
  const dayEnd = zonedToUtc(addDays(date, 1), "00:00");
  const [bookings, blocks, busy] = await Promise.all([
    listBookings({ from: dayStart, to: dayEnd, status: ACTIVE_STATUSES }),
    listBlocks(dayStart, dayEnd),
    googleBusy(dayStart, dayEnd),
  ]);

  const taken: Interval[] = bookings
    .filter((b) => b.id !== opts.ignoreBookingId)
    .map((b) => ({ start: Date.parse(b.start_at), end: Date.parse(b.end_at) }));
  const hard: Interval[] = [
    ...blocks.map((b) => ({ start: Date.parse(b.start_at), end: Date.parse(b.end_at) })),
    ...busy,
  ];

  const step = Math.max(5, settings.rules.slotInterval);
  const capacity = Math.max(1, settings.rules.capacity);
  const earliest = opts.ignoreNotice ? 0 : Date.now() + settings.rules.minNoticeHours * 3600_000;
  const open = minutesOf(hours.open);
  const close = minutesOf(hours.close);

  const slots: Slot[] = [];
  for (let m = open; m + durationMin <= close; m += step) {
    const start = zonedToUtc(date, timeOf(m));
    const end = new Date(start.getTime() + durationMin * 60_000);
    const iv = { start: start.getTime(), end: end.getTime() };
    if (iv.start < earliest) continue;
    if (hard.some((h) => overlaps(h, iv))) continue;
    if (taken.filter((t) => overlaps(t, iv)).length >= capacity) continue;
    slots.push({ time: timeOf(m), start: start.toISOString(), end: end.toISOString() });
  }
  return slots;
}
