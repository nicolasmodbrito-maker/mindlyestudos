"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block, Booking } from "@/lib/data";
import { STATUS_BLOCK, type BookingStatus } from "@/lib/admin-shared";
import { fmtTime, timeOf, weekdayOf, zonedParts } from "@/lib/time";
import { WEEKDAYS_SHORT } from "@/lib/settings-defaults";
import { useBookingEditor } from "./booking-editor";

export type AgendaDay = { date: string; hours: { open: string; close: string } | null };

type Props = {
  days: AgendaDay[];
  today: string;
  initialDay: string;
  startMin: number;
  endMin: number;
  interval: number;
  bookings: Booking[];
  blocks: Block[];
  busy: { start: string; end: string }[];
};

const HOUR = 60; // px por hora

/** Minutos desde 00:00 (no fuso do studio) para um instante, limitado ao dia `date`. */
function minutesIn(date: string, iso: string, edge: "start" | "end") {
  const p = zonedParts(iso);
  if (p.date < date) return 0;
  if (p.date > date) return 24 * 60;
  const m = p.hour * 60 + p.minute;
  return edge === "end" && m === 0 ? 24 * 60 : m;
}

type Placed = { b: Booking; top: number; height: number; lane: number; lanes: number };

function layout(date: string, list: Booking[], startMin: number): Placed[] {
  const items = list
    .filter((b) => zonedParts(b.start_at).date <= date && zonedParts(b.end_at).date >= date)
    .map((b) => ({ b, s: minutesIn(date, b.start_at, "start"), e: minutesIn(date, b.end_at, "end") }))
    .filter((x) => x.e > x.s)
    .sort((a, b) => a.s - b.s || b.e - a.e);
  // Agrupa sobreposições e distribui em colunas lado a lado.
  const out: Placed[] = [];
  let cluster: { x: (typeof items)[number]; lane: number }[] = [];
  let clusterEnd = -1;
  const flush = () => {
    const lanes = Math.max(1, ...cluster.map((c) => c.lane + 1));
    cluster.forEach((c) =>
      out.push({ b: c.x.b, top: ((c.x.s - startMin) / 60) * HOUR, height: Math.max(22, ((c.x.e - c.x.s) / 60) * HOUR - 2), lane: c.lane, lanes }),
    );
    cluster = [];
  };
  for (const x of items) {
    if (x.s >= clusterEnd && cluster.length) flush();
    const used = new Set(cluster.filter((c) => minutesIn(date, c.x.b.end_at, "end") > x.s).map((c) => c.lane));
    let lane = 0;
    while (used.has(lane)) lane++;
    cluster.push({ x, lane });
    clusterEnd = Math.max(clusterEnd, x.e);
  }
  if (cluster.length) flush();
  return out;
}

export function AgendaView(props: Props) {
  const { days, today, startMin, endMin } = props;
  const [selected, setSelected] = React.useState(props.initialDay);
  const [nowMin, setNowMin] = React.useState<number | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const tick = () => {
      const p = zonedParts(new Date());
      setNowMin(p.date === today ? p.hour * 60 + p.minute : null);
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [today]);

  const hours = Array.from({ length: (endMin - startMin) / 60 + 1 }, (_, i) => startMin + i * 60);
  const height = ((endMin - startMin) / 60) * HOUR;

  return (
    <div className="overflow-hidden rounded-3xl border border-espresso/8 bg-[#fffdfb]">
      {/* Seletor de dia (celular) */}
      <div className="flex gap-1 border-b border-espresso/8 p-2 lg:hidden">
        {days.map((d) => {
          const p = d.date.split("-");
          const active = d.date === selected;
          const count = props.bookings.filter((b) => b.status !== "cancelled" && zonedParts(b.start_at).date === d.date).length;
          return (
            <button
              key={d.date}
              type="button"
              onClick={() => setSelected(d.date)}
              className={cn(
                "flex min-w-0 flex-1 cursor-pointer flex-col items-center rounded-2xl py-2 text-xs transition-colors",
                active ? "bg-espresso text-ivory" : d.hours ? "text-cocoa" : "text-taupe/60",
              )}
            >
              <span className="font-medium">{WEEKDAYS_SHORT[weekdayOf(d.date)]}</span>
              <span className={cn("mt-0.5 text-lg font-semibold", d.date === today && !active && "text-gold")}>{Number(p[2])}</span>
              <span className={cn("mt-0.5 size-1.5 rounded-full", count ? (active ? "bg-gold-light" : "bg-gold") : "bg-transparent")} />
            </button>
          );
        })}
      </div>

      {/* Cabeçalho da semana (desktop) */}
      <div className="hidden grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b border-espresso/8 lg:grid">
        <span />
        {days.map((d) => (
          <div key={d.date} className={cn("border-l border-espresso/6 px-3 py-3", !d.hours && "bg-espresso/[0.02]")}>
            <span className="text-xs font-medium text-taupe">{WEEKDAYS_SHORT[weekdayOf(d.date)]}</span>
            <span
              className={cn(
                "ml-1.5 inline-grid size-7 place-items-center rounded-full text-sm font-semibold",
                d.date === today && "bg-gold text-white",
              )}
            >
              {Number(d.date.slice(8))}
            </span>
            {!d.hours && <span className="ml-2 text-[0.65rem] tracking-wide text-taupe uppercase">fechado</span>}
          </div>
        ))}
      </div>

      <div ref={scrollRef} className="scroll-thin max-h-[calc(100dvh-16rem)] overflow-y-auto lg:max-h-[calc(100dvh-15rem)]" data-lenis-prevent>
        <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] py-3 lg:grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
          {/* Régua de horas */}
          <div className="relative" style={{ height }}>
            {hours.map((m) => (
              <span key={m} className="absolute right-2 -translate-y-1/2 text-[0.68rem] text-taupe tabular-nums" style={{ top: ((m - startMin) / 60) * HOUR }}>
                {m < endMin || m === endMin ? timeOf(m) : ""}
              </span>
            ))}
          </div>
          {days.map((d) => (
            <DayColumn
              key={d.date}
              day={d}
              hidden={d.date !== selected}
              {...props}
              height={height}
              hours={hours}
              nowMin={d.date === today ? nowMin : null}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function DayColumn({
  day,
  hidden,
  startMin,
  endMin,
  interval,
  bookings,
  blocks,
  busy,
  height,
  hours,
  nowMin,
}: Props & { day: AgendaDay; hidden: boolean; height: number; hours: number[]; nowMin: number | null }) {
  const { open } = useBookingEditor();
  const placed = React.useMemo(() => layout(day.date, bookings, startMin), [day.date, bookings, startMin]);
  const openMin = day.hours ? Number(day.hours.open.slice(0, 2)) * 60 + Number(day.hours.open.slice(3)) : null;
  const closeMin = day.hours ? Number(day.hours.close.slice(0, 2)) * 60 + Number(day.hours.close.slice(3)) : null;
  const slots = Array.from({ length: Math.ceil((endMin - startMin) / interval) }, (_, i) => startMin + i * interval);

  const shade = (list: { start_at?: string; start?: string; end_at?: string; end?: string; reason?: string }[]) =>
    list
      .map((x) => {
        const s = minutesIn(day.date, (x.start_at ?? x.start)!, "start");
        const e = minutesIn(day.date, (x.end_at ?? x.end)!, "end");
        return { s: Math.max(s, startMin), e: Math.min(e, endMin), reason: x.reason };
      })
      .filter((x) => x.e > x.s);

  return (
    <div className={cn("relative border-l border-espresso/6", hidden && "hidden lg:block", !day.hours && "bg-espresso/[0.025]")} style={{ height }}>
      {/* linhas das horas */}
      {hours.map((m) => (
        <div key={m} className="pointer-events-none absolute inset-x-0 border-t border-espresso/6" style={{ top: ((m - startMin) / 60) * HOUR }} />
      ))}
      {/* fora do expediente */}
      {openMin != null && openMin > startMin && (
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-espresso/[0.035]" style={{ height: ((openMin - startMin) / 60) * HOUR }} />
      )}
      {closeMin != null && closeMin < endMin && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-espresso/[0.035]" style={{ top: ((closeMin - startMin) / 60) * HOUR }} />
      )}
      {/* horários vazios clicáveis */}
      {slots.map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => open(undefined, { date: day.date, time: timeOf(m) })}
          className="group absolute inset-x-0 cursor-pointer"
          style={{ top: ((m - startMin) / 60) * HOUR, height: (interval / 60) * HOUR }}
          aria-label={`Marcar às ${timeOf(m)}`}
        >
          <span className="mx-1 hidden h-[calc(100%-2px)] items-center gap-1 rounded-lg border border-dashed border-gold/50 bg-gold/5 px-2 text-[0.68rem] font-semibold text-[#8a6430] group-hover:flex group-focus-visible:flex">
            <Plus className="size-3" /> {timeOf(m)}
          </span>
        </button>
      ))}
      {/* bloqueios */}
      {shade(blocks).map((x, i) => (
        <div
          key={`b${i}`}
          className="pointer-events-none absolute inset-x-0 z-[1] overflow-hidden bg-[repeating-linear-gradient(135deg,rgba(36,25,21,.07)_0_6px,transparent_6px_12px)] px-2 py-1"
          style={{ top: ((x.s - startMin) / 60) * HOUR, height: ((x.e - x.s) / 60) * HOUR }}
        >
          <span className="text-[0.68rem] font-semibold text-cocoa/80">{x.reason || "Bloqueado"}</span>
        </div>
      ))}
      {/* compromissos do Google */}
      {shade(busy).map((x, i) => (
        <div
          key={`g${i}`}
          className="pointer-events-none absolute right-1 left-1 z-[1] overflow-hidden rounded-lg border border-sky-200 bg-sky-50/90 px-2 py-1"
          style={{ top: ((x.s - startMin) / 60) * HOUR + 1, height: ((x.e - x.s) / 60) * HOUR - 2 }}
        >
          <span className="text-[0.66rem] font-semibold text-sky-800">Google Agenda</span>
        </div>
      ))}
      {/* agendamentos */}
      {placed.map(({ b, top, height: h, lane, lanes }) => (
        <button
          key={b.id}
          type="button"
          onClick={() => open(b)}
          className={cn(
            "absolute z-[2] cursor-pointer overflow-hidden rounded-xl border-l-[3px] px-2 py-1 text-left shadow-[0_6px_16px_-10px_rgba(36,25,21,.5)] transition-transform hover:z-[3] hover:scale-[1.02]",
            STATUS_BLOCK[b.status as BookingStatus],
          )}
          style={{
            top: top + 1,
            height: h,
            left: `calc(${(lane / lanes) * 100}% + 3px)`,
            width: `calc(${100 / lanes}% - 6px)`,
          }}
        >
          <span className="block truncate text-[0.72rem] leading-tight font-bold">
            {fmtTime(b.start_at)} {b.customer_name.split(" ")[0]}
          </span>
          {h > 34 && <span className="block truncate text-[0.68rem] leading-tight opacity-80">{b.service_name}</span>}
        </button>
      ))}
      {/* agora */}
      {nowMin != null && nowMin >= startMin && nowMin <= endMin && (
        <div className="pointer-events-none absolute inset-x-0 z-[4] flex items-center" style={{ top: ((nowMin - startMin) / 60) * HOUR }}>
          <span className="-ml-1 size-2 rounded-full bg-rose-deep" />
          <span className="h-px flex-1 bg-rose-deep" />
        </div>
      )}
    </div>
  );
}
