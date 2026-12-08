"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { endSession, requireAdmin, startSession } from "@/lib/auth";
import { resolveSecret } from "@/lib/session";
import { adminPassword, safeEqual } from "@/lib/secrets";
import {
  createBlock,
  createBooking,
  deleteBlock,
  deleteBooking,
  deletePushSubscription,
  deleteService,
  getBooking,
  getService,
  getSettings,
  listBookings,
  normalizePhone,
  saveService,
  savePushSubscription,
  setSetting,
  updateBooking,
  updateCustomerNotes,
  upsertCustomer,
  logActivity,
  type BookingStatus,
} from "@/lib/data";
import { availableSlots } from "@/lib/availability";
import { onBookingCreated, onBookingUpdated } from "@/lib/notify";
import { sendPushToAll } from "@/lib/push";
import { deleteGoogleEvent, disconnectGoogle, getGoogleSettings, syncBookingToGoogle } from "@/lib/google";
import { isValidDate, zonedToUtc } from "@/lib/time";
import type { BookingRules, WeekHours } from "@/lib/settings-defaults";

export type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string; conflict?: boolean };

function done<T>(data?: T): Result<T> {
  revalidatePath("/admin", "layout");
  return { ok: true, data };
}

/* ------------------------------------------------------------------ sessão */

const attempts = new Map<string, number[]>();

export async function loginAction(_: unknown, formData: FormData): Promise<{ error?: string }> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 8) return { error: "Muitas tentativas. Aguarde 15 minutos." };

  const expected = adminPassword();
  if (!expected) return { error: "Defina ADMIN_PASSWORD nas variáveis de ambiente para liberar o painel." };
  if (!resolveSecret()) return { error: "Defina SESSION_SECRET (mínimo 32 caracteres) nas variáveis de ambiente." };
  const password = String(formData.get("password") ?? "");
  if (!safeEqual(password, expected)) {
    recent.push(now);
    attempts.set(ip, recent);
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Senha incorreta." };
  }
  attempts.delete(ip);
  await startSession();
  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ agendamentos */

const STATUSES = ["pending", "confirmed", "completed", "cancelled", "no_show"] as const;

export async function setBookingStatusAction(id: string, status: BookingStatus): Promise<Result> {
  await requireAdmin();
  if (!STATUSES.includes(status)) return { ok: false, error: "Status inválido" };
  const prev = await getBooking(id);
  if (!prev) return { ok: false, error: "Agendamento não encontrado" };
  const b = await updateBooking(id, { status });
  if (b) await onBookingUpdated(b, prev);
  return done();
}

const bookingInput = z.object({
  id: z.string().optional(),
  serviceId: z.number().int().nullable(),
  serviceName: z.string().trim().min(1, "Informe o serviço"),
  customerName: z.string().trim().min(2, "Informe o nome da cliente"),
  customerPhone: z.string().trim().min(8, "Informe o WhatsApp"),
  date: z.string().refine(isValidDate, "Data inválida"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido"),
  duration: z.number().int().min(5).max(12 * 60),
  status: z.enum(STATUSES),
  notes: z.string().max(1000).default(""),
  internalNotes: z.string().max(2000).default(""),
  priceCents: z.number().int().nullable(),
  force: z.boolean().default(false),
});

export type BookingInput = z.input<typeof bookingInput>;

export async function saveBookingAction(raw: BookingInput): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const parsed = bookingInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const input = parsed.data;
  const phone = normalizePhone(input.customerPhone);
  const start = zonedToUtc(input.date, input.time);
  const end = new Date(start.getTime() + input.duration * 60_000);

  // Conflito: avisa, mas deixa a Renata decidir (encaixe).
  if (!input.force && ["pending", "confirmed"].includes(input.status)) {
    const overlapping = await listBookings({ from: start, to: end, status: ["pending", "confirmed"] });
    const settings = await getSettings();
    const others = overlapping.filter((b) => b.id !== input.id);
    if (others.length >= Math.max(1, settings.rules.capacity)) {
      return {
        ok: false,
        conflict: true,
        error: `Esse horário já tem ${others.map((o) => o.customer_name).join(", ")}. Salvar mesmo assim como encaixe?`,
      };
    }
  }

  if (input.id) {
    const prev = await getBooking(input.id);
    if (!prev) return { ok: false, error: "Agendamento não encontrado" };
    const b = await updateBooking(input.id, {
      service_id: input.serviceId,
      service_name: input.serviceName,
      customer_name: input.customerName,
      customer_phone: phone,
      start_at: start.toISOString(),
      end_at: end.toISOString(),
      status: input.status,
      notes: input.notes,
      internal_notes: input.internalNotes,
      price_cents: input.priceCents,
    });
    await upsertCustomer(phone, input.customerName);
    if (b) await onBookingUpdated(b, prev);
    return done({ id: input.id });
  }

  const b = await createBooking({
    serviceId: input.serviceId,
    serviceName: input.serviceName,
    customerName: input.customerName,
    customerPhone: phone,
    notes: input.notes,
    internalNotes: input.internalNotes,
    start,
    end,
    status: input.status,
    source: "admin",
    priceCents: input.priceCents,
  });
  await onBookingCreated(b);
  return done({ id: b.id });
}

export async function deleteBookingAction(id: string): Promise<Result> {
  await requireAdmin();
  const b = await getBooking(id);
  if (b?.google_event_id) await deleteGoogleEvent(b.google_event_id);
  await deleteBooking(id);
  if (b) await logActivity("deleted", `Agendamento excluído: ${b.customer_name} · ${b.service_name}`);
  return done();
}

export async function adminSlotsAction(date: string, duration: number, ignoreId?: string) {
  await requireAdmin();
  if (!isValidDate(date)) return [];
  const slots = await availableSlots(date, duration, { ignoreBookingId: ignoreId, ignoreNotice: true });
  return slots.map((s) => s.time);
}

/* ------------------------------------------------------------------ clientes */

export async function saveCustomerNotesAction(phone: string, notes: string): Promise<Result> {
  await requireAdmin();
  await updateCustomerNotes(phone, notes.slice(0, 2000));
  return done();
}

export async function customerHistoryAction(phone: string) {
  await requireAdmin();
  return listBookings({ phone, order: "desc", limit: 50 });
}

/* ------------------------------------------------------------------ serviços */

const serviceInput = z.object({
  id: z.number().int().optional(),
  category: z.string().trim().min(2),
  name: z.string().trim().min(2),
  description: z.string().trim().max(400).default(""),
  duration_min: z.number().int().min(5).max(12 * 60),
  price_cents: z.number().int().min(0).nullable(),
  active: z.boolean(),
});

export async function saveServiceAction(raw: z.input<typeof serviceInput>): Promise<Result<{ id: number }>> {
  await requireAdmin();
  const parsed = serviceInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Confira nome, categoria e duração." };
  const id = await saveService(parsed.data);
  return done({ id });
}

export async function deleteServiceAction(id: number): Promise<Result> {
  await requireAdmin();
  const s = await getService(id);
  await deleteService(id);
  if (s) await logActivity("service", `Serviço removido: ${s.name}`);
  return done();
}

/* ------------------------------------------------------------------ configurações */

const time = z.string().regex(/^\d{2}:\d{2}$/);
const hoursSchema = z.record(
  z.enum(["0", "1", "2", "3", "4", "5", "6"]),
  z.object({ open: time, close: time }).nullable(),
);

export async function saveHoursAction(hours: WeekHours): Promise<Result> {
  await requireAdmin();
  const parsed = hoursSchema.safeParse(hours);
  if (!parsed.success) return { ok: false, error: "Horários inválidos" };
  await setSetting("hours", parsed.data);
  return done();
}

const rulesSchema = z.object({
  slotInterval: z.number().int().min(5).max(240),
  capacity: z.number().int().min(1).max(10),
  minNoticeHours: z.number().min(0).max(168),
  maxDaysAhead: z.number().int().min(1).max(365),
  autoConfirm: z.boolean(),
  onlineBooking: z.boolean(),
});

export async function saveRulesAction(rules: BookingRules): Promise<Result> {
  await requireAdmin();
  const parsed = rulesSchema.safeParse(rules);
  if (!parsed.success) return { ok: false, error: "Regras inválidas" };
  await setSetting("rules", parsed.data);
  return done();
}

export async function createBlockAction(input: {
  date: string;
  endDate?: string;
  allDay: boolean;
  start?: string;
  end?: string;
  reason: string;
}): Promise<Result> {
  await requireAdmin();
  if (!isValidDate(input.date)) return { ok: false, error: "Data inválida" };
  const endDate = input.endDate && isValidDate(input.endDate) ? input.endDate : input.date;
  const start = zonedToUtc(input.date, input.allDay ? "00:00" : input.start || "00:00");
  const endBase = input.allDay
    ? new Date(zonedToUtc(endDate, "00:00").getTime() + 24 * 3600_000)
    : zonedToUtc(endDate, input.end || "23:59");
  if (endBase <= start) return { ok: false, error: "O fim precisa ser depois do início" };
  await createBlock(start, endBase, input.reason.slice(0, 120));
  return done();
}

export async function deleteBlockAction(id: number): Promise<Result> {
  await requireAdmin();
  await deleteBlock(id);
  return done();
}

/* ------------------------------------------------------------------ notificações */

export async function subscribePushAction(sub: { endpoint: string; keys: { p256dh: string; auth: string } }): Promise<Result> {
  await requireAdmin();
  if (!sub?.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) return { ok: false, error: "Inscrição inválida" };
  const h = await headers();
  await savePushSubscription({ endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth }, h.get("user-agent") ?? "");
  return done();
}

export async function unsubscribePushAction(endpoint: string): Promise<Result> {
  await requireAdmin();
  await deletePushSubscription(endpoint);
  return done();
}

export async function testPushAction(): Promise<Result<{ sent: number }>> {
  await requireAdmin();
  const r = await sendPushToAll({
    title: "Notificações ativadas ✨",
    body: "Você vai receber um aviso aqui sempre que alguém agendar pelo site.",
    url: "/admin",
    tag: "test",
  });
  if (r.skipped) return { ok: false, error: "Configure as chaves VAPID (veja o README) para enviar notificações." };
  if (!r.sent) return { ok: false, error: "Nenhum aparelho recebeu. Ative as notificações neste aparelho primeiro." };
  return { ok: true, data: { sent: r.sent } };
}

/* ------------------------------------------------------------------ Google Agenda */

export async function updateGoogleAction(input: { calendarId: string; blockBusy: boolean }): Promise<Result> {
  await requireAdmin();
  const s = await getGoogleSettings();
  if (!s) return { ok: false, error: "Agenda não conectada" };
  await setSetting("google", { ...s, calendarId: input.calendarId.trim() || "primary", blockBusy: input.blockBusy });
  return done();
}

export async function disconnectGoogleAction(): Promise<Result> {
  await requireAdmin();
  await disconnectGoogle();
  await logActivity("google", "Google Agenda desconectado");
  return done();
}

export async function resyncGoogleAction(): Promise<Result<{ synced: number; failed: number }>> {
  await requireAdmin();
  const upcoming = await listBookings({ from: new Date(Date.now() - 24 * 3600_000), status: ["pending", "confirmed"] });
  let synced = 0;
  let failed = 0;
  for (const b of upcoming) {
    const r = await syncBookingToGoogle(b);
    if (r.ok) synced++;
    else failed++;
  }
  if (failed && !synced) return { ok: false, error: "Não foi possível sincronizar. Veja o erro no cartão do Google." };
  return done({ synced, failed });
}
