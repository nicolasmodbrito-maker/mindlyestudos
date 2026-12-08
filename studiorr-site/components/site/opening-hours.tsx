"use client";

import * as React from "react";
import { DEFAULT_SETTINGS, WEEKDAYS, type WeekHours } from "@/lib/settings-defaults";
import { cn } from "@/lib/utils";

const fmt = (t: string) => t.replace(/^0/, "").replace(":00", "h").replace(":", "h");

/** Agrupa dias com o mesmo horário: "Terça a sexta · 8h às 19h". */
function group(hours: WeekHours) {
  const order = [2, 3, 4, 5, 6, 0, 1];
  const rows: { days: number[]; label: string }[] = [];
  for (const d of order) {
    const h = hours[String(d) as keyof WeekHours];
    const label = h ? `${fmt(h.open)} às ${fmt(h.close)}` : "Fechado";
    const last = rows[rows.length - 1];
    if (last && last.label === label && order.indexOf(last.days[last.days.length - 1]) === order.indexOf(d) - 1) last.days.push(d);
    else rows.push({ days: [d], label });
  }
  return rows.map((r) => ({
    days:
      r.days.length === 1
        ? WEEKDAYS[r.days[0]]
        : r.days.length === 2
          ? `${WEEKDAYS[r.days[0]]} e ${WEEKDAYS[r.days[1]].toLowerCase()}`
          : `${WEEKDAYS[r.days[0]]} a ${WEEKDAYS[r.days[r.days.length - 1]].toLowerCase()}`,
    label: r.label,
  }));
}

/** Horário de funcionamento (atualiza com o que estiver salvo no painel). */
export function OpeningHours({ className, compact }: { className?: string; compact?: boolean }) {
  const [hours, setHours] = React.useState<WeekHours>(DEFAULT_SETTINGS.hours);
  React.useEffect(() => {
    fetch("/api/booking/options")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.hours && setHours(j.hours))
      .catch(() => {});
  }, []);
  return (
    <ul className={cn("grid gap-1.5", className)}>
      {group(hours).map((r) => (
        <li key={r.days} className={cn("flex justify-between gap-4", compact ? "" : "text-lg")}>
          <span>{r.days}</span>
          <span className={cn("tabular-nums", r.label === "Fechado" && "opacity-60")}>{r.label}</span>
        </li>
      ))}
    </ul>
  );
}
