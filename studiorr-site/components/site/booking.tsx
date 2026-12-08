"use client";

import * as React from "react";
import gsap from "gsap";
import { ArrowLeft, ArrowRight, CalendarPlus, Check, Clock, Loader2, Sparkles } from "lucide-react";
import { WhatsAppIcon } from "./icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { BUSINESS, DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from "@/lib/business";
import { fmtDuration, fmtLocalDateLong, fmtMoney } from "@/lib/time";
import { prefersReducedMotion } from "./motion";

type ServiceOpt = { id: number; category: string; name: string; description: string; duration: number; price: number | null };
type Options = { enabled: boolean; services: ServiceOpt[]; dates: string[] };
type Slot = { time: string; start: string; end: string };
type OpenArgs = { serviceName?: string; category?: string; note?: string };

const BookingContext = React.createContext<{ open: (args?: OpenArgs) => void } | null>(null);

export function useBooking() {
  const ctx = React.useContext(BookingContext);
  if (!ctx) throw new Error("useBooking precisa do BookingProvider");
  return ctx;
}

/** Botão que abre o agendamento. Use em qualquer lugar do site. */
export function BookButton({
  children,
  serviceName,
  category,
  note,
  ...props
}: React.ComponentProps<typeof Button> & OpenArgs) {
  const { open } = useBooking();
  return (
    <Button
      {...props}
      onClick={(e) => {
        props.onClick?.(e);
        open({ serviceName, category, note });
      }}
    >
      {children}
    </Button>
  );
}

const STEPS = ["Serviço", "Data e horário", "Seus dados"] as const;

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = React.useState(false);
  const [preset, setPreset] = React.useState<OpenArgs>({});
  const [session, setSession] = React.useState(0);

  const open = React.useCallback((args: OpenArgs = {}) => {
    setPreset(args);
    setSession((s) => s + 1);
    setOpen(true);
  }, []);

  React.useEffect(() => {
    const onHash = () => {
      if (location.hash === "#agendar-online") open();
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [open]);

  return (
    <BookingContext.Provider value={{ open }}>
      {children}
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent side="bottom" className="overflow-hidden p-0">
          <BookingFlow key={session} preset={preset} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </BookingContext.Provider>
  );
}

function googleCalendarUrl(title: string, start: string, end: string) {
  const f = (d: string) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${f(start)}/${f(end)}`,
    details: `Agendamento no ${BUSINESS.fullName}. WhatsApp: ${BUSINESS.phoneDisplay}`,
    location: BUSINESS.address.full,
    ctz: BUSINESS.timezone,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

function BookingFlow({ preset, onClose }: { preset: OpenArgs; onClose: () => void }) {
  const [options, setOptions] = React.useState<Options | null>(null);
  const [loadError, setLoadError] = React.useState(false);
  const [step, setStep] = React.useState(0);
  const [category, setCategory] = React.useState<string | null>(preset.category ?? null);
  const [service, setService] = React.useState<ServiceOpt | null>(null);
  const [pickedDate, setDate] = React.useState<string | null>(null);
  const [slotData, setSlotData] = React.useState<{ key: string; slots: Slot[] } | null>(null);
  const [slot, setSlot] = React.useState<Slot | null>(null);
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [notes, setNotes] = React.useState(preset.note ?? "");
  const [website, setWebsite] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<{ status: string; start: string; end: string; service: string } | null>(null);
  // A primeira data disponível já vem escolhida.
  const date = pickedDate ?? options?.dates[0] ?? null;
  const slotKey = service && date ? `${service.id}|${date}` : "";
  const slots = slotData && slotData.key === slotKey ? slotData.slots : null;
  const panelRef = React.useRef<HTMLDivElement>(null);
  const datesRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let alive = true;
    fetch("/api/booking/options", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((o: Options) => {
        if (!alive) return;
        setOptions(o);
        const wanted = preset.serviceName
          ? o.services.find((s) => s.name.toLowerCase() === preset.serviceName!.toLowerCase())
          : undefined;
        if (wanted) {
          setService(wanted);
          setCategory(wanted.category);
          setStep(1);
        } else if (!preset.category) {
          setCategory(o.services[0]?.category ?? null);
        }
      })
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
    };
  }, [preset.serviceName, preset.category]);

  // Busca horários quando data/serviço mudam.
  React.useEffect(() => {
    if (!service || !date) return;
    let alive = true;
    const key = `${service.id}|${date}`;
    fetch(`/api/booking/slots?date=${date}&serviceId=${service.id}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { slots?: Slot[] }) => alive && setSlotData({ key, slots: j.slots ?? [] }))
      .catch(() => alive && setSlotData({ key, slots: [] }));
    return () => {
      alive = false;
    };
  }, [service, date]);

  // Transição entre passos.
  React.useLayoutEffect(() => {
    if (!panelRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      panelRef.current.children,
      { y: 18, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.6, ease: "expo.out", stagger: 0.05 },
    );
  }, [step, done]);

  const categories = React.useMemo(
    () => Array.from(new Set(options?.services.map((s) => s.category) ?? [])),
    [options],
  );

  const submit = async () => {
    if (!service || !date || !slot) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ serviceId: service.id, date, time: slot.time, name, phone, notes, website }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Não foi possível agendar agora.");
        if (res.status === 409 && json.slots) {
          setSlotData({ key: slotKey, slots: json.slots });
          setSlot(null);
          setStep(1);
        }
        return;
      }
      setDone({ status: json.status, start: json.start, end: json.end, service: json.service });
    } catch {
      setError("Sem conexão. Tente novamente ou chame no WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const fallback = (
    <div className="flex flex-col items-center gap-5 px-6 py-14 text-center sm:px-10">
      <div className="grid size-14 place-items-center rounded-full bg-whatsapp/10 text-whatsapp">
        <WhatsAppIcon className="size-6" />
      </div>
      <DialogTitle className="font-serif text-3xl">Vamos agendar pelo WhatsApp?</DialogTitle>
      <DialogDescription className="max-w-sm text-muted-foreground">
        {loadError
          ? "Não conseguimos carregar a agenda agora. Fale direto com a Renata pelo WhatsApp."
          : "A agenda online está pausada no momento. A Renata responde rapidinho pelo WhatsApp."}
      </DialogDescription>
      <Button asChild variant="whatsapp" size="lg">
        <a href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener">
          <WhatsAppIcon /> Chamar no WhatsApp
        </a>
      </Button>
    </div>
  );

  if (loadError || (options && !options.enabled)) return fallback;

  if (done) {
    const when = `${fmtLocalDateLong(date!)} às ${slot?.time}`;
    const msg = `Olá, Renata! Acabei de agendar pelo site 💅\n\n*${done.service}*\n${when}\nNome: ${name}${notes ? `\nObs.: ${notes}` : ""}`;
    return (
      <div ref={panelRef} className="flex flex-col items-center gap-5 px-6 pt-14 pb-10 text-center sm:px-12">
        <div className="relative grid size-20 place-items-center rounded-full bg-gold/12 text-gold">
          <span className="absolute inset-0 animate-ping rounded-full bg-gold/15 [animation-iteration-count:2]" />
          <Check className="size-9" strokeWidth={1.6} />
        </div>
        <DialogTitle className="font-serif text-4xl leading-tight">
          {done.status === "confirmed" ? "Horário confirmado!" : "Pedido recebido!"}
        </DialogTitle>
        <DialogDescription className="max-w-md text-[0.95rem] text-muted-foreground">
          {done.status === "confirmed"
            ? "Seu horário está garantido. Te esperamos com carinho!"
            : "Seu horário ficou reservado. A Renata confirma com você pelo WhatsApp em breve."}
        </DialogDescription>
        <div className="w-full max-w-sm rounded-2xl border border-border bg-porcelain p-5 text-left">
          <p className="font-serif text-xl">{done.service}</p>
          <p className="mt-1 text-sm text-muted-foreground first-letter:uppercase">{when}</p>
          <p className="mt-3 text-xs text-muted-foreground">{BUSINESS.address.full}</p>
        </div>
        <div className="flex w-full max-w-sm flex-col gap-2.5">
          <Button asChild variant="whatsapp" size="lg">
            <a href={whatsappLink(msg)} target="_blank" rel="noopener">
              <WhatsAppIcon /> Enviar confirmação no WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href={googleCalendarUrl(`${done.service} · ${BUSINESS.name}`, done.start, done.end)} target="_blank" rel="noopener">
              <CalendarPlus /> Salvar na minha agenda
            </a>
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    );
  }

  const canNext = step === 0 ? !!service : step === 1 ? !!slot : name.trim().length >= 2 && phone.replace(/\D/g, "").length >= 10;

  return (
    <div className="flex max-h-[94dvh] flex-col sm:max-h-[88dvh]">
      {/* Cabeçalho */}
      <div className="border-b border-border/70 px-6 pt-6 pb-4 sm:px-8">
        <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.2em] text-gold uppercase">
          <Sparkles className="size-3.5" /> Agendamento online
        </p>
        <DialogTitle className="mt-1 font-serif text-3xl leading-tight sm:text-[2.1rem]">
          {step === 0 ? "O que vamos fazer hoje?" : step === 1 ? "Escolha o melhor horário" : "Quase lá!"}
        </DialogTitle>
        <DialogDescription className="sr-only">Escolha serviço, data e horário para agendar no Studio RR.</DialogDescription>
        <div className="mt-4 flex gap-1.5" aria-hidden>
          {STEPS.map((s, i) => (
            <div key={s} className="h-1 flex-1 overflow-hidden rounded-full bg-cream">
              <div
                className="h-full rounded-full bg-gold transition-[width] duration-700 ease-[var(--ease-out-expo)]"
                style={{ width: i < step ? "100%" : i === step ? "50%" : "0%" }}
              />
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Passo {step + 1} de 3 · {STEPS[step]}
        </p>
      </div>

      {/* Conteúdo */}
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-6 py-5 sm:px-8" data-lenis-prevent>
        {!options ? (
          <div className="grid h-56 place-items-center text-muted-foreground">
            <Loader2 className="size-6 animate-spin" />
          </div>
        ) : (
          <div ref={panelRef} key={step}>
            {step === 0 && (
              <>
                <div className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 pb-1 sm:-mx-8 sm:px-8">
                  {categories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={cn(
                        "h-9 shrink-0 cursor-pointer rounded-full border px-4 text-sm transition-colors",
                        c === category
                          ? "border-espresso bg-espresso text-ivory"
                          : "border-border bg-porcelain text-cocoa hover:border-espresso/40",
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <ul className="mt-4 grid gap-2.5">
                  {options.services
                    .filter((s) => !category || s.category === category)
                    .map((s) => {
                      const active = service?.id === s.id;
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setService(s);
                              setSlot(null);
                            }}
                            className={cn(
                              "group flex w-full cursor-pointer items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-300",
                              active
                                ? "border-gold bg-gold/8 shadow-[0_10px_30px_-18px_rgba(176,138,85,.8)]"
                                : "border-border bg-porcelain hover:-translate-y-0.5 hover:border-espresso/25",
                            )}
                          >
                            <span
                              className={cn(
                                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
                                active ? "border-gold bg-gold text-white" : "border-espresso/25",
                              )}
                            >
                              {active && <Check className="size-3" strokeWidth={3} />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-baseline justify-between gap-3">
                                <span className="font-medium">{s.name}</span>
                                {s.price != null && <span className="text-sm font-semibold text-cocoa">{fmtMoney(s.price)}</span>}
                              </span>
                              <span className="mt-0.5 block text-sm text-muted-foreground">{s.description}</span>
                              <span className="mt-1.5 inline-flex items-center gap-1 text-xs text-taupe">
                                <Clock className="size-3" /> aprox. {fmtDuration(s.duration)}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                </ul>
              </>
            )}

            {step === 1 && service && (
              <>
                <div className="flex items-center justify-between rounded-2xl bg-cream/70 px-4 py-3 text-sm">
                  <span className="font-medium">{service.name}</span>
                  <button type="button" className="cursor-pointer text-xs font-semibold text-gold underline-offset-4 hover:underline" onClick={() => setStep(0)}>
                    trocar
                  </button>
                </div>
                <Label className="mt-5 block">Data</Label>
                <div
                  ref={datesRef}
                  className="no-scrollbar -mx-6 mt-2 flex snap-x gap-2 overflow-x-auto px-6 pb-2 sm:-mx-8 sm:px-8"
                >
                  {options.dates.map((d) => {
                    const dt = new Date(d + "T12:00:00Z");
                    const wd = dt.toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" }).replace(".", "");
                    const mo = dt.toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" }).replace(".", "");
                    const active = d === date;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setDate(d);
                          setSlot(null);
                        }}
                        className={cn(
                          "flex w-16 shrink-0 cursor-pointer snap-start flex-col items-center rounded-2xl border py-2.5 transition-all duration-300",
                          active ? "border-espresso bg-espresso text-ivory" : "border-border bg-porcelain hover:border-espresso/30",
                        )}
                      >
                        <span className="text-[0.65rem] tracking-widest uppercase opacity-70">{wd}</span>
                        <span className="font-serif text-2xl leading-tight">{dt.getUTCDate()}</span>
                        <span className="text-[0.65rem] uppercase opacity-70">{mo}</span>
                      </button>
                    );
                  })}
                </div>
                <Label className="mt-4 block">Horários livres {date && <span className="normal-case tracking-normal">· {fmtLocalDateLong(date)}</span>}</Label>
                <div className="mt-2 min-h-28">
                  {!slots ? (
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <div key={i} className="h-10 animate-pulse rounded-xl bg-cream" />
                      ))}
                    </div>
                  ) : slots.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
                      Sem horários livres nesse dia para este serviço. Tente outra data ou{" "}
                      <a className="font-semibold text-whatsapp underline-offset-4 hover:underline" href={whatsappLink(`Olá! Gostaria de agendar ${service.name}. Tem algum encaixe?`)} target="_blank" rel="noopener">
                        peça um encaixe no WhatsApp
                      </a>
                      .
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {slots.map((s) => (
                        <button
                          key={s.time}
                          type="button"
                          onClick={() => setSlot(s)}
                          className={cn(
                            "h-10 cursor-pointer rounded-xl border text-sm font-medium tabular-nums transition-all duration-300",
                            slot?.time === s.time
                              ? "border-gold bg-gold text-white shadow-[0_8px_20px_-10px_rgba(176,138,85,.9)]"
                              : "border-border bg-porcelain hover:-translate-y-0.5 hover:border-espresso/30",
                          )}
                        >
                          {s.time}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {step === 2 && service && slot && date && (
              <form
                className="grid gap-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (canNext) submit();
                }}
              >
                <div className="rounded-2xl bg-cream/70 p-4">
                  <p className="font-serif text-xl">{service.name}</p>
                  <p className="text-sm text-muted-foreground first-letter:uppercase">
                    {fmtLocalDateLong(date)} às {slot.time} · aprox. {fmtDuration(service.duration)}
                  </p>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="bk-name">Seu nome</Label>
                  <Input id="bk-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Como podemos te chamar?" required />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="bk-phone">WhatsApp</Label>
                  <Input
                    id="bk-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(62) 9 0000-0000"
                    required
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="bk-notes">Observações (opcional)</Label>
                  <Textarea
                    id="bk-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex.: quero francesinha, tenho alergia a…, é para um evento…"
                    rows={3}
                  />
                </div>
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                  aria-hidden
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Ao confirmar, seu horário fica reservado e a Renata entra em contato pelo WhatsApp. Atendimento somente com hora marcada.
                </p>
                <button type="submit" hidden />
              </form>
            )}
            {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
          </div>
        )}
      </div>

      {/* Rodapé */}
      <div className="flex items-center gap-3 border-t border-border/70 bg-porcelain/80 px-6 py-4 sm:px-8">
        {step > 0 ? (
          <Button variant="ghost" size="icon" onClick={() => setStep((s) => s - 1)} aria-label="Voltar">
            <ArrowLeft />
          </Button>
        ) : (
          <a
            href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-1.5 text-xs font-semibold text-whatsapp"
          >
            <WhatsAppIcon className="size-4" /> Prefiro WhatsApp
          </a>
        )}
        <Button
          className="ml-auto min-w-40"
          size="lg"
          variant={step === 2 ? "gold" : "default"}
          disabled={!canNext || submitting}
          onClick={() => (step < 2 ? setStep((s) => s + 1) : submit())}
        >
          {submitting ? (
            <Loader2 className="animate-spin" />
          ) : step < 2 ? (
            <>
              Continuar <ArrowRight />
            </>
          ) : (
            <>
              Confirmar agendamento <Check />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
