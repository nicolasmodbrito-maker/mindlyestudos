import Link from "next/link";
import { Globe, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getBooking, listBookings, type Booking } from "@/lib/data";
import { fmtDuration, fmtLongDate, fmtTime, todayLocal, zonedParts, addDays } from "@/lib/time";
import { formatPhone } from "@/lib/phone";
import { STATUS_DOT, type BookingStatus } from "@/lib/admin-shared";
import { PageHeader, NewBookingButton } from "@/components/admin/shell";
import { StatusBadge } from "@/components/admin/booking-editor";
import { AutoOpenBooking, ConfirmButton, OpenBooking, WaConfirmButton } from "@/components/admin/bits";
import { cn } from "@/lib/utils";

export const metadata = { title: "Agendamentos" };

const TABS = [
  { id: "proximos", label: "Próximos" },
  { id: "aguardando", label: "Aguardando" },
  { id: "passados", label: "Passados" },
  { id: "cancelados", label: "Cancelados" },
  { id: "todos", label: "Todos" },
] as const;
type Tab = (typeof TABS)[number]["id"];

async function load(tab: Tab, q?: string) {
  const now = new Date();
  switch (tab) {
    case "aguardando":
      return listBookings({ from: now, status: ["pending"], q });
    case "passados":
      return listBookings({ to: now, status: ["confirmed", "completed", "no_show", "pending"], q, order: "desc", limit: 200 });
    case "cancelados":
      return listBookings({ status: ["cancelled", "no_show"], q, order: "desc", limit: 200 });
    case "todos":
      return listBookings({ q, order: "desc", limit: 300 });
    default:
      return listBookings({ from: now, status: ["pending", "confirmed"], q });
  }
}

export default async function BookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = (TABS.find((t) => t.id === sp.tab)?.id ?? "proximos") as Tab;
  const q = typeof sp.q === "string" && sp.q.trim() ? sp.q.trim().slice(0, 60) : undefined;
  const [list, focus, pendingCount] = await Promise.all([
    load(tab, q),
    typeof sp.id === "string" ? getBooking(sp.id) : Promise.resolve(null),
    listBookings({ from: new Date(), status: ["pending"] }).then((l) => l.length),
  ]);

  const groups = new Map<string, Booking[]>();
  for (const b of list) {
    const d = zonedParts(b.start_at).date;
    groups.set(d, [...(groups.get(d) ?? []), b]);
  }
  const today = todayLocal();

  const href = (t: Tab) => {
    const u = new URLSearchParams();
    if (t !== "proximos") u.set("tab", t);
    if (q) u.set("q", q);
    const s = u.toString();
    return `/admin/agendamentos${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <AutoOpenBooking booking={focus} />
      <PageHeader title="Agendamentos" subtitle={`${list.length} ${list.length === 1 ? "resultado" : "resultados"}`} actions={<NewBookingButton />} />

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0" aria-label="Filtro">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={href(t.id)}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors",
                t.id === tab ? "bg-espresso text-ivory" : "bg-[#fffdfb] text-cocoa hover:bg-white",
              )}
            >
              {t.label}
              {t.id === "aguardando" && pendingCount > 0 && (
                <span className="rounded-full bg-amber-500 px-1.5 text-[0.65rem] font-bold text-white">{pendingCount}</span>
              )}
            </Link>
          ))}
        </nav>
        <form className="relative lg:w-80" action="/admin/agendamentos">
          {tab !== "proximos" && <input type="hidden" name="tab" value={tab} />}
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-taupe" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar cliente, telefone ou serviço"
            className="h-10 w-full rounded-full border border-espresso/12 bg-[#fffdfb] pr-4 pl-10 text-sm outline-none focus:border-gold"
          />
        </form>
      </div>

      {list.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-espresso/15 px-6 py-16 text-center text-sm text-taupe">
          {q ? `Nada encontrado para “${q}”.` : "Nenhum agendamento por aqui."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {Array.from(groups.entries()).map(([date, items]) => (
            <section key={date}>
              <h2 className="mb-2 flex items-baseline gap-2 px-1 text-sm font-semibold first-letter:uppercase">
                <span className="first-letter:uppercase">{fmtLongDate(items[0].start_at)}</span>
                {date === today && <span className="rounded-full bg-gold px-2 py-0.5 text-[0.62rem] font-bold text-white">HOJE</span>}
                {date === addDays(today, 1) && <span className="text-xs font-medium text-taupe">amanhã</span>}
              </h2>
              <ul className="divide-y divide-espresso/6 overflow-hidden rounded-3xl border border-espresso/8 bg-[#fffdfb]">
                {items.map((b) => (
                  <li key={b.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:px-5">
                    <OpenBooking booking={b} className="flex min-w-0 flex-1 items-center gap-4">
                      <span className="w-12 shrink-0 text-sm font-semibold tabular-nums">{fmtTime(b.start_at)}</span>
                      <span className={cn("size-2 shrink-0 rounded-full", STATUS_DOT[b.status as BookingStatus])} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className={cn("truncate font-semibold", b.status === "cancelled" && "line-through opacity-60")}>{b.customer_name}</span>
                          {b.source === "site" && <Globe className="size-3.5 shrink-0 text-gold" aria-label="Agendado pelo site" />}
                        </span>
                        <span className="block truncate text-xs text-taupe">
                          {b.service_name} · {fmtDuration(Math.round((Date.parse(b.end_at) - Date.parse(b.start_at)) / 60000))} ·{" "}
                          {formatPhone(b.customer_phone)}
                        </span>
                      </span>
                      <span className="hidden sm:block">
                        <StatusBadge status={b.status as BookingStatus} />
                      </span>
                    </OpenBooking>
                    <div className="flex items-center gap-2 pl-16 sm:pl-0">
                      <span className="sm:hidden">
                        <StatusBadge status={b.status as BookingStatus} />
                      </span>
                      {b.status === "pending" && Date.parse(b.start_at) > Date.now() && <ConfirmButton id={b.id} />}
                      <WaConfirmButton booking={b} kind={b.status === "pending" ? "confirm" : "reminder"} label="" className="px-2.5" />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
