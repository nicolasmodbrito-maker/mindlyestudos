/** Utilidades de data/hora sempre no fuso do studio (America/Sao_Paulo). */
export const TZ = "America/Sao_Paulo";

const partsFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  weekday: "short",
});

const WD: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export type ZonedParts = {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  weekday: number; // 0..6
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

export function zonedParts(input: Date | string | number): ZonedParts {
  const d = input instanceof Date ? input : new Date(input);
  const p: Record<string, string> = {};
  for (const part of partsFmt.formatToParts(d)) p[part.type] = part.value;
  const year = Number(p.year);
  const month = Number(p.month);
  const day = Number(p.day);
  const hour = Number(p.hour) % 24;
  const minute = Number(p.minute);
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    time: `${String(hour).padStart(2, "0")}:${p.minute}`,
    weekday: WD[p.weekday] ?? 0,
    year,
    month,
    day,
    hour,
    minute,
  };
}

/** Diferença (ms) entre o horário local do studio e UTC no instante dado. */
function tzOffsetMs(instant: number) {
  const p = zonedParts(instant);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, new Date(instant).getUTCSeconds());
  return asUtc - Math.floor(instant / 1000) * 1000;
}

/** Converte data + hora locais do studio para um Date (UTC). */
export function zonedToUtc(date: string, time = "00:00"): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const first = guess - tzOffsetMs(guess);
  const second = guess - tzOffsetMs(first);
  return new Date(second);
}

export function todayLocal(now = new Date()) {
  return zonedParts(now).date;
}

export function addDays(date: string, days: number) {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function weekdayOf(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function minutesOf(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function timeOf(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function isValidDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date + "T00:00:00Z"));
}

const longDate = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
const shortDate = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit" });
const timeFmt = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const fullDate = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });

export function fmtLongDate(d: Date | string) {
  return longDate.format(typeof d === "string" ? new Date(d) : d);
}
export function fmtShortDate(d: Date | string) {
  return shortDate.format(typeof d === "string" ? new Date(d) : d);
}
export function fmtFullDate(d: Date | string) {
  return fullDate.format(typeof d === "string" ? new Date(d) : d);
}
export function fmtTime(d: Date | string) {
  return timeFmt.format(typeof d === "string" ? new Date(d) : d);
}
/** Para uma data local "YYYY-MM-DD": "terça-feira, 9 de dezembro". */
export function fmtLocalDateLong(date: string) {
  return fmtLongDate(zonedToUtc(date, "12:00"));
}

export function fmtDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

export function fmtMoney(cents: number | null | undefined) {
  if (cents == null) return "";
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
