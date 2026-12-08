import { NextResponse, after, type NextRequest } from "next/server";
import { z } from "zod";
import { createBooking, getService, getSettings, normalizePhone } from "@/lib/data";
import { availableSlots, bookableDates } from "@/lib/availability";
import { onBookingCreated } from "@/lib/notify";
import { isValidDate } from "@/lib/time";

export const dynamic = "force-dynamic";

const schema = z.object({
  serviceId: z.number().int().positive(),
  date: z.string().refine(isValidDate),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().trim().min(2, "Informe seu nome").max(80),
  phone: z.string().trim().min(8, "Informe seu WhatsApp").max(25),
  notes: z.string().trim().max(500).optional().default(""),
  website: z.string().optional(), // honeypot
});

// Limite simples por IP (melhor esforço; em produção a Vercel já filtra abuso pesado).
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Muitas tentativas. Aguarde alguns minutos ou chame no WhatsApp." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos" }, { status: 400 });
  }
  const input = parsed.data;
  if (input.website) return NextResponse.json({ ok: true, id: "ok" }); // robô

  const phone = normalizePhone(input.phone);
  if (phone.length < 12 || phone.length > 13) {
    return NextResponse.json({ error: "Confira o número de WhatsApp (com DDD)." }, { status: 400 });
  }

  const [settings, service] = await Promise.all([getSettings(), getService(input.serviceId)]);
  if (!settings.rules.onlineBooking) {
    return NextResponse.json({ error: "A agenda online está pausada. Fale com a gente no WhatsApp." }, { status: 409 });
  }
  if (!service || !service.active) return NextResponse.json({ error: "Serviço indisponível" }, { status: 404 });
  if (!bookableDates(settings).includes(input.date)) {
    return NextResponse.json({ error: "Data indisponível" }, { status: 409 });
  }

  const slots = await availableSlots(input.date, service.duration_min, { settings });
  const slot = slots.find((s) => s.time === input.time);
  if (!slot) {
    return NextResponse.json(
      { error: "Esse horário acabou de ser preenchido. Escolha outro, por favor.", slots },
      { status: 409 },
    );
  }

  const booking = await createBooking({
    serviceId: service.id,
    serviceName: service.name,
    customerName: input.name,
    customerPhone: phone,
    notes: input.notes,
    start: new Date(slot.start),
    end: new Date(slot.end),
    status: settings.rules.autoConfirm ? "confirmed" : "pending",
    source: "site",
    priceCents: service.price_cents,
  });

  after(() => onBookingCreated(booking).catch((err) => console.error("[booking] pós-processamento", err)));

  return NextResponse.json({
    ok: true,
    id: booking.id,
    status: booking.status,
    service: service.name,
    start: booking.start_at,
    end: booking.end_at,
  });
}
