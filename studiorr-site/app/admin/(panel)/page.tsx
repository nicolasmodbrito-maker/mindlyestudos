import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarCheck2,
  CalendarDays,
  CalendarPlus,
  CircleAlert,
  CircleCheck,
  Clock3,
  Globe,
  Hourglass,
  KeyRound,
  Sparkles,
} from "lucide-react";
import { requirePanel } from "@/lib/auth";
import { getSettings, listActivity, listBookings, listPushSubscriptions, type Booking } from "@/lib/data";
import { getGoogleSettings, googleConfigured } from "@/lib/google";
import { pushConfigured } from "@/lib/push";
import { dayIsOpen } from "@/lib/availability";
import { addDays, fmtDuration, fmtLongDate, fmtMoney, fmtShortDate, fmtTime, todayLocal, weekdayOf, zonedParts, zonedToUtc } from "@/lib/time";
import { STATUS_DOT, type BookingStatus } from "@/lib/admin-shared";
import { WEEKDAYS_SHORT } from "@/lib/settings-defaults";
import { PageHeader, NewBookingButton } from "@/components/admin/shell";
import { StatusBadge } from "@/components/admin/booking-editor";
import { ConfirmButton, OpenBooking, WaConfirmButton } from "@/components/admin/bits";
import { cn } from "@/lib/utils";

export const metadata = { title: "Painel" };

function greeting() {
  const h = zonedParts(new Date()).hour;
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

function ago(iso: string) {
  const diff = Date.now() - Date.parse(iso);
  const m = Math.round(diff / 60000);
  if (m < 1) return "agora";
  if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ontem" : `há ${d} dias`;
}

export default async function Dashboard() {
  await requirePanel();
  const now = new Date();
  const today = todayLocal(now);
  const dayStart = zonedToUtc(today, "00:00");
  const tomorrow = zonedToUtc(addDays(today, 1), "00:00");
  const p = zonedParts(now);
  const monthStart = zonedToUtc(`${p.year}-${String(p.month).padStart(2, "0")}-01`, "00:00");
  const nextMonth = p.month === 12 ? `${p.year + 1}-01-01` : `${p.year}-${String(p.month + 1).padStart(2, "0")}-01`;
  const monthEnd = zonedToUtc(nextMonth, "00:00");

  const [todays, pending, next14, month, recentSite, activity, settings, google, subs] = await Promise.all([
    listBookings({ from: dayStart, to: tomorrow }),
    listBookings({ from: now, status: ["pending"] }),
    listBookings({ from: dayStart, to: zonedToUtc(addDays(today, 14), "00:00"), status: ["pending", "confirmed"] }),
    listBookings({ from: monthStart, to: monthEnd, status: ["pending", "confirmed", "completed"] }),
    listBookings({ createdAfter: new Date(now.getTime() - 7 * 86400_000) }),
    listActivity(8),
    getSettings(),
    getGoogleSettings(),
    listPushSubscriptions(),
  ]);

  const todayActive = todays.filter((b) => b.status !== "cancelled");
  const nextToday = todayActive.find((b) => Date.parse(b.end_at) > now.getTime() && b.status !== "no_show");
  const next7 = next14.filter((b) => Date.parse(b.start_at) < zonedToUtc(addDays(today, 7), "00:00").getTime()).length;
  const monthRevenue = month.reduce((s, b) => s + (b.price_cents ?? 0), 0);
  const fromSite = recentSite.filter((b) => b.source === "site").length;

  // Gráfico: agendamentos por dia, próximos 14 dias.
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = addDays(today, i);
    const count = next14.filter((b) => zonedParts(b.start_at).date === date).length;
    return { date, count, open: Boolean(dayIsOpen(settings, date)) };
  });
  const max = Math.max(1, ...days.map((d) => d.count));
  const peak = days.reduce((a, d) => (d.count > a.count ? d : a), days[0]);

  const setup = [
    { ok: Boolean(process.env.ADMIN_PASSWORD), label: "Senha própria do painel", hint: "Defina ADMIN_PASSWORD na Vercel", href: "/admin/configuracoes#seguranca", icon: KeyRound },
    {
      ok: Boolean(google),
      label: "Google Agenda conectado",
      hint: googleConfigured() ? "Conecte em Configurações" : "Configure as credenciais do Google (README)",
      href: "/admin/configuracoes#google",
      icon: CalendarCheck2,
    },
    {
      ok: subs.length > 0,
      label: "Notificações no celular",
      hint: pushConfigured() ? "Ative em Configurações, no seu celular" : "Configure as chaves VAPID (README)",
      href: "/admin/configuracoes#notificacoes",
      icon: BellRing,
    },
  ];
  const setupLeft = setup.filter((s) => !s.ok);

  return (
    <>
      <PageHeader
        title={
          <>
            {greeting()}, <em className="text-rose-deep">Renata</em>
          </>
        }
        subtitle={fmtLongDate(now)}
        actions={
          <>
            <Link
              href="/admin/agenda"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-espresso/15 px-5 text-sm font-semibold text-cocoa transition-colors hover:bg-white"
            >
              <CalendarDays className="size-4" /> Ver agenda
            </Link>
            <NewBookingButton />
          </>
        }
      />

      {setupLeft.length > 0 && (
        <section className="mb-6 rounded-3xl border border-gold/25 bg-[linear-gradient(120deg,#fffaf3,#f8efe3)] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="size-4 text-gold" /> Deixe o painel pronto ({setup.length - setupLeft.length}/{setup.length})
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-3">
            {setup.map((s) => (
              <li key={s.label}>
                <Link
                  href={s.href}
                  className={cn(
                    "flex h-full items-start gap-3 rounded-2xl border p-4 text-sm transition-colors",
                    s.ok ? "border-emerald-200 bg-emerald-50/60" : "border-espresso/10 bg-white/70 hover:border-gold/50",
                  )}
                >
                  {s.ok ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <s.icon className="mt-0.5 size-4 shrink-0 text-gold" />}
                  <span>
                    <span className="block font-semibold">{s.label}</span>
                    {!s.ok && <span className="mt-0.5 block text-xs text-taupe">{s.hint}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* KPIs */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label="Resumo">
        <Stat
          label="Atendimentos hoje"
          value={todayActive.length}
          note={nextToday ? `Próximo às ${fmtTime(nextToday.start_at)} · ${nextToday.customer_name.split(" ")[0]}` : "Nenhum restante hoje"}
          icon={Clock3}
          accent
        />
        <Stat
          label="Aguardando confirmação"
          value={pending.length}
          note={pending.length ? "Confirme e avise pelo WhatsApp" : "Tudo confirmado"}
          icon={Hourglass}
          href="/admin/agendamentos?tab=aguardando"
          warn={pending.length > 0}
        />
        <Stat label="Próximos 7 dias" value={next7} note={`${fromSite} novo(s) pelo site nesta semana`} icon={Globe} href="/admin/agenda" />
        <Stat
          label="Agendamentos no mês"
          value={month.length}
          note={monthRevenue ? `${fmtMoney(monthRevenue)} previstos` : "Cadastre valores para ver o faturamento"}
          icon={CalendarDays}
        />
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        {/* Hoje */}
        <Panel title="Agenda de hoje" action={{ href: `/admin/agenda?d=${today}`, label: "Abrir dia" }}>
          {todays.length === 0 ? (
            <Empty icon={CalendarPlus} text={dayIsOpen(settings, today) ? "Nenhum horário marcado para hoje." : "Hoje o studio está fechado. Bom descanso! ☕"}>
              <NewBookingButton date={today} label="Marcar horário" />
            </Empty>
          ) : (
            <ol className="relative grid gap-1.5 before:absolute before:top-3 before:bottom-3 before:left-[3.6rem] before:w-px before:bg-espresso/10">
              {todays.map((b) => {
                const past = Date.parse(b.end_at) < now.getTime();
                const current = Date.parse(b.start_at) <= now.getTime() && !past;
                return (
                  <li key={b.id}>
                    <OpenBooking
                      booking={b}
                      className={cn(
                        "group flex w-full items-center gap-4 rounded-2xl px-2 py-2.5 transition-colors hover:bg-cream/60",
                        past && "opacity-55",
                        current && "bg-gold/8",
                      )}
                    >
                      <span className="w-11 shrink-0 text-right text-sm font-semibold tabular-nums">{fmtTime(b.start_at)}</span>
                      <span className={cn("relative z-10 size-2.5 shrink-0 rounded-full ring-4 ring-[#fffdfb]", STATUS_DOT[b.status as BookingStatus])} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{b.customer_name}</span>
                        <span className="block truncate text-xs text-taupe">
                          {b.service_name} · {fmtDuration(Math.round((Date.parse(b.end_at) - Date.parse(b.start_at)) / 60000))}
                        </span>
                      </span>
                      {current ? (
                        <span className="rounded-full bg-gold px-2.5 py-0.5 text-[0.65rem] font-bold text-white">AGORA</span>
                      ) : (
                        <StatusBadge status={b.status as BookingStatus} />
                      )}
                    </OpenBooking>
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>

        {/* Pendentes */}
        <Panel title="Aguardando confirmação" action={{ href: "/admin/agendamentos?tab=aguardando", label: "Ver todos" }}>
          {pending.length === 0 ? (
            <Empty icon={CircleCheck} text="Nenhum pedido pendente. Os novos agendamentos do site aparecem aqui." />
          ) : (
            <ul className="grid gap-2">
              {pending.slice(0, 5).map((b) => (
                <PendingRow key={b.id} b={b} />
              ))}
            </ul>
          )}
        </Panel>

        {/* Gráfico */}
        <Panel title="Próximos 14 dias" subtitle="Agendamentos ativos por dia">
          <figure>
            <div className="relative h-44 border-b border-espresso/12" role="img" aria-label="Agendamentos por dia nos próximos 14 dias">
              {/* linha de grade no topo (valor máximo) */}
              <div className="absolute inset-x-0 top-0 border-t border-espresso/8" />
              <span className="absolute -top-2.5 right-0 bg-[#fffdfb] pl-1.5 text-[0.65rem] text-taupe tabular-nums">{max}</span>
              <div className="absolute inset-0 grid grid-cols-14 items-end gap-0.5">
                {days.map((d, i) => {
                  const h = (d.count / max) * 100;
                  return (
                    <Link
                      key={d.date}
                      href={`/admin/agenda?d=${d.date}`}
                      className="group relative flex h-full items-end justify-center outline-none"
                      aria-label={`${fmtShortDate(zonedToUtc(d.date, "12:00"))}: ${d.open ? `${d.count} agendamento(s)` : "fechado"}`}
                    >
                      {d.open ? (
                        <span
                          className="w-full max-w-6 rounded-t-[4px] bg-[#b5833d] transition-[filter] group-hover:brightness-110 group-focus-visible:brightness-110"
                          style={{ height: `${Math.max(h, d.count ? 4 : 0)}%` }}
                        />
                      ) : (
                        <span className="mb-1 size-1 rounded-full bg-espresso/20" />
                      )}
                      {d === peak && d.count > 0 && (
                        <span className="absolute text-[0.68rem] font-semibold text-espresso tabular-nums" style={{ bottom: `calc(${h}% + 4px)` }}>
                          {d.count}
                        </span>
                      )}
                      <span
                        className={cn(
                          "pointer-events-none invisible absolute bottom-full z-10 mb-1 rounded-lg bg-espresso px-2.5 py-1.5 text-center whitespace-nowrap text-ivory opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100",
                          i < 2 ? "left-0" : i > 11 ? "right-0" : "left-1/2 -translate-x-1/2",
                        )}
                      >
                        <span className="block text-sm font-semibold">{d.open ? d.count : "Fechado"}</span>
                        <span className="block text-[0.65rem] text-ivory/70">
                          {WEEKDAYS_SHORT[weekdayOf(d.date)]} {fmtShortDate(zonedToUtc(d.date, "12:00"))}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
            <div className="mt-2 grid grid-cols-14 gap-0.5 text-center text-[0.6rem] text-taupe tabular-nums" aria-hidden>
              {days.map((d, i) => (
                <span key={d.date} className={cn(i === 0 && "font-bold text-espresso")}>
                  {i === 0 ? "hoje" : Number(d.date.slice(8))}
                </span>
              ))}
            </div>
            <figcaption className="sr-only">
              <table>
                <tbody>
                  {days.map((d) => (
                    <tr key={d.date}>
                      <th>{d.date}</th>
                      <td>{d.open ? d.count : "fechado"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </figcaption>
          </figure>
        </Panel>

        {/* Atividade */}
        <Panel title="Atividade recente">
          {activity.length === 0 ? (
            <Empty icon={Sparkles} text="As novidades da agenda aparecem aqui." />
          ) : (
            <ul className="grid gap-3.5">
              {activity.map((a) => (
                <li key={a.id} className="flex gap-3 text-sm">
                  <span
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      a.kind === "created" ? "bg-gold" : a.kind.includes("cancel") ? "bg-rose-400" : a.kind === "google" ? "bg-sky-500" : "bg-espresso/25",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    {a.booking_id ? (
                      <Link href={`/admin/agendamentos?id=${a.booking_id}`} className="hover:underline">
                        {a.message}
                      </Link>
                    ) : (
                      a.message
                    )}
                    <span className="block text-xs text-taupe">{ago(a.created_at)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  note,
  icon: Icon,
  href,
  accent,
  warn,
}: {
  label: string;
  value: number;
  note: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  accent?: boolean;
  warn?: boolean;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className={cn("text-xs font-medium", accent ? "text-ivory/70" : "text-taupe")}>{label}</span>
        <Icon className={cn("size-4", accent ? "text-gold-light" : warn ? "text-amber-600" : "text-gold")} />
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-4xl font-semibold tracking-tight sm:text-[2.6rem]">{value}</span>
        {warn && <CircleAlert className="size-4 text-amber-600" aria-label="Requer atenção" />}
      </div>
      <p className={cn("mt-1 line-clamp-2 text-xs", accent ? "text-ivory/70" : "text-taupe")}>{note}</p>
    </>
  );
  const cls = cn(
    "block rounded-3xl border p-4 transition-colors sm:p-5",
    accent ? "border-espresso bg-espresso text-ivory" : "border-espresso/8 bg-[#fffdfb]",
    href && !accent && "hover:border-gold/50",
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function Panel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-espresso/8 bg-[#fffdfb] p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl leading-none sm:text-[1.7rem]">{title}</h2>
          {subtitle && <p className="mt-1 text-xs text-taupe">{subtitle}</p>}
        </div>
        {action && (
          <Link href={action.href} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-cocoa hover:text-gold">
            {action.label} <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function Empty({ icon: Icon, text, children }: { icon: React.ComponentType<{ className?: string }>; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-espresso/12 px-6 py-10 text-center">
      <Icon className="size-6 text-gold" />
      <p className="max-w-xs text-sm text-taupe">{text}</p>
      {children}
    </div>
  );
}

function PendingRow({ b }: { b: Booking }) {
  return (
    <li className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-3.5">
      <OpenBooking booking={b} className="block w-full">
        <span className="flex items-center justify-between gap-3">
          <span className="truncate font-semibold">{b.customer_name}</span>
          <span className="shrink-0 text-xs font-semibold text-amber-800 tabular-nums">
            {fmtShortDate(b.start_at)} · {fmtTime(b.start_at)}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-xs text-taupe">{b.service_name}</span>
      </OpenBooking>
      <div className="mt-3 flex flex-wrap gap-2">
        <ConfirmButton id={b.id} />
        <WaConfirmButton booking={b} label="Confirmar no WhatsApp" />
      </div>
    </li>
  );
}
