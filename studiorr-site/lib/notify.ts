import "server-only";
import { logActivity, type Booking } from "./data";
import { syncBookingToGoogle } from "./google";
import { sendPushToAll } from "./push";
import { fmtShortDate, fmtTime, fmtLongDate } from "./time";

function when(b: Booking) {
  return `${fmtShortDate(b.start_at)} às ${fmtTime(b.start_at)}`;
}

/** Novo agendamento feito pelo site: avisa no celular e cria o evento na agenda. */
export async function onBookingCreated(b: Booking) {
  const fromSite = b.source === "site";
  await logActivity(
    "created",
    `${fromSite ? "Novo agendamento pelo site" : "Agendamento criado"}: ${b.customer_name} · ${b.service_name} · ${when(b)}`,
    b.id,
  );
  await Promise.allSettled([
    syncBookingToGoogle(b),
    fromSite
      ? sendPushToAll({
          title: b.status === "pending" ? "Novo agendamento para confirmar 💅" : "Novo agendamento confirmado 💅",
          body: `${b.customer_name} · ${b.service_name}\n${fmtLongDate(b.start_at)} às ${fmtTime(b.start_at)}`,
          url: `/admin/agendamentos?id=${b.id}`,
          tag: `booking-${b.id}`,
        })
      : Promise.resolve(),
  ]);
}

const LABEL: Record<string, string> = {
  pending: "voltou para pendente",
  confirmed: "confirmado",
  completed: "concluído",
  cancelled: "cancelado",
  no_show: "marcado como falta",
};

export async function onBookingUpdated(b: Booking, prev: Booking | null) {
  const statusChanged = prev && prev.status !== b.status;
  const moved = prev && (prev.start_at !== b.start_at || prev.end_at !== b.end_at);
  if (statusChanged) await logActivity("status", `${b.customer_name} · ${b.service_name}: ${LABEL[b.status] ?? b.status}`, b.id);
  else if (moved) await logActivity("moved", `${b.customer_name} remarcado para ${when(b)}`, b.id);
  await syncBookingToGoogle(b);
}
