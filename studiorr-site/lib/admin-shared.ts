/** Utilidades do painel que rodam no navegador e no servidor. */
import { BUSINESS, whatsappLink } from "./business";
import { fmtLongDate, fmtTime, todayLocal, zonedParts, addDays } from "./time";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no_show";

export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Aguardando",
  confirmed: "Confirmado",
  completed: "Concluído",
  cancelled: "Cancelado",
  no_show: "Faltou",
};

export const STATUS_DOT: Record<BookingStatus, string> = {
  pending: "bg-amber-500",
  confirmed: "bg-emerald-600",
  completed: "bg-stone-400",
  cancelled: "bg-rose-500",
  no_show: "bg-orange-500",
};

export const STATUS_BLOCK: Record<BookingStatus, string> = {
  pending: "border-amber-400 bg-amber-50 text-amber-950",
  confirmed: "border-emerald-500 bg-emerald-50 text-emerald-950",
  completed: "border-stone-300 bg-stone-100 text-stone-700",
  cancelled: "border-rose-300 bg-rose-50 text-rose-900 line-through opacity-70",
  no_show: "border-orange-300 bg-orange-50 text-orange-900",
};

type B = { customer_name: string; customer_phone: string; service_name: string; start_at: string };

const first = (name: string) => name.trim().split(/\s+/)[0] ?? name;

function when(b: B) {
  const day = zonedParts(b.start_at).date;
  const today = todayLocal();
  if (day === today) return "hoje";
  if (day === addDays(today, 1)) return "amanhã";
  return fmtLongDate(b.start_at);
}

export const MESSAGES = {
  confirm: (b: B) =>
    `Olá, ${first(b.customer_name)}! ✨ Seu horário no ${BUSINESS.name} está confirmado:\n\n💅 ${b.service_name}\n📅 ${fmtLongDate(
      b.start_at,
    )}\n⏰ ${fmtTime(b.start_at)}\n📍 ${BUSINESS.address.street} - ${BUSINESS.address.district}\n\nQualquer imprevisto, é só me avisar por aqui. Até lá! 💕`,
  reminder: (b: B) =>
    `Oi, ${first(b.customer_name)}! Passando para lembrar do seu horário de ${b.service_name} ${when(b)} às ${fmtTime(
      b.start_at,
    )}. Te espero no studio! 💕`,
  reschedule: (b: B) =>
    `Oi, ${first(b.customer_name)}! Tudo bem? Precisei ajustar a agenda: podemos remarcar seu horário de ${b.service_name} (${fmtLongDate(
      b.start_at,
    )} às ${fmtTime(b.start_at)})? Me diz quais horários ficam bons pra você. 🙏`,
  cancel: (b: B) =>
    `Oi, ${first(b.customer_name)}! Seu horário de ${b.service_name} (${fmtLongDate(b.start_at)} às ${fmtTime(
      b.start_at,
    )}) foi cancelado. Quando quiser remarcar, é só me chamar. 💕`,
  thanks: (b: B) =>
    `${first(b.customer_name)}, obrigada pela visita! 💕 Se puder, deixe sua avaliação no Google — ajuda muito o studio: ${BUSINESS.mapsUrl}`,
  free: (b: B) => `Oi, ${first(b.customer_name)}! `,
};

export function waTo(phone: string, message: string) {
  return whatsappLink(message, phone);
}
