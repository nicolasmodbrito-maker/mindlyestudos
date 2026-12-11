import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requirePanel } from "@/lib/auth";
import { getSettings, listBlocks, listBookings } from "@/lib/data";
import { getGoogleSettings, googleBusy } from "@/lib/google";
import { dayIsOpen } from "@/lib/availability";
import { addDays, isValidDate, minutesOf, todayLocal, weekdayOf, zonedParts, zonedToUtc } from "@/lib/time";
import { PageHeader, NewBookingButton } from "@/components/admin/shell";
import { AgendaView, type AgendaDay } from "@/components/admin/agenda-view";
import { STATUS_DOT, STATUS_LABEL, type BookingStatus } from "@/lib/admin-shared";

export const metadata = { title: "Agenda" };

const monthFmt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "numeric", month: "long" });

export default async function AgendaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePanel();
  const sp = await searchParams;
  const today = todayLocal();
  const anchor = typeof sp.d === "string" && isValidDate(sp.d) ? sp.d : today;
  // Semana de segunda a domingo.
  const wd = weekdayOf(anchor);
  const weekStart = addDays(anchor, wd === 0 ? -6 : 1 - wd);
  const dates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const from = zonedToUtc(weekStart, "00:00");
  const to = zonedToUtc(addDays(weekStart, 7), "00:00");

  const [settings, bookings, blocks, google] = await Promise.all([
    getSettings(),
    listBookings({ from, to }),
    listBlocks(from, to),
    getGoogleSettings(),
  ]);
  const busy = google?.blockBusy ? await googleBusy(from, to) : [];

  // Faixa de horas exibida: do primeiro horário de abertura ao último de fechamento (e o que houver marcado fora disso).
  let startMin = 24 * 60;
  let endMin = 0;
  const days: AgendaDay[] = dates.map((date) => {
    const h = dayIsOpen(settings, date);
    if (h) {
      startMin = Math.min(startMin, minutesOf(h.open));
      endMin = Math.max(endMin, minutesOf(h.close));
    }
    return { date, hours: h ? { open: h.open, close: h.close } : null };
  });
  for (const b of bookings) {
    if (b.status === "cancelled") continue;
    const s = zonedParts(b.start_at);
    const e = zonedParts(b.end_at);
    startMin = Math.min(startMin, s.hour * 60 + s.minute);
    endMin = Math.max(endMin, e.date === s.date ? e.hour * 60 + e.minute : 24 * 60);
  }
  if (startMin >= endMin) {
    startMin = 8 * 60;
    endMin = 19 * 60;
  }
  startMin = Math.floor(startMin / 60) * 60;
  endMin = Math.ceil(endMin / 60) * 60;

  const label = `${monthFmt.format(zonedToUtc(dates[0], "12:00"))} – ${monthFmt.format(zonedToUtc(dates[6], "12:00"))}`;

  return (
    <>
      <PageHeader
        title="Agenda"
        subtitle={label}
        actions={
          <>
            <div className="flex items-center rounded-full border border-espresso/15 bg-[#fffdfb]">
              <Link href={`/admin/agenda?d=${addDays(weekStart, -7)}`} className="grid size-10 place-items-center rounded-full hover:bg-cream" aria-label="Semana anterior">
                <ChevronLeft className="size-4" />
              </Link>
              <Link href="/admin/agenda" className="px-3 text-sm font-semibold">
                Hoje
              </Link>
              <Link href={`/admin/agenda?d=${addDays(weekStart, 7)}`} className="grid size-10 place-items-center rounded-full hover:bg-cream" aria-label="Próxima semana">
                <ChevronRight className="size-4" />
              </Link>
            </div>
            <span className="hidden sm:inline-flex">
              <NewBookingButton />
            </span>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-taupe">
        {(["pending", "confirmed", "completed"] as BookingStatus[]).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${STATUS_DOT[s]}`} /> {STATUS_LABEL[s]}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-[repeating-linear-gradient(135deg,#d9cfc6_0_3px,transparent_3px_6px)]" /> Bloqueado
        </span>
        {google?.blockBusy && (
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-sky-300" /> Compromisso no Google Agenda
          </span>
        )}
        <span className="ml-auto hidden lg:inline">Clique num horário vazio para marcar.</span>
      </div>
      <AgendaView
        days={days}
        today={today}
        initialDay={dates.includes(anchor) ? anchor : dates[0]}
        startMin={startMin}
        endMin={endMin}
        interval={Math.max(15, Math.min(60, settings.rules.slotInterval))}
        bookings={bookings}
        blocks={blocks}
        busy={busy.map((b) => ({ start: new Date(b.start).toISOString(), end: new Date(b.end).toISOString() }))}
      />
    </>
  );
}
