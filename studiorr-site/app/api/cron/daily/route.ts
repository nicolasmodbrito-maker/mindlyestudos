import { NextResponse, type NextRequest } from "next/server";
import { listBookings } from "@/lib/data";
import { sendPushToAll } from "@/lib/push";
import { addDays, fmtTime, todayLocal, zonedToUtc } from "@/lib/time";

export const dynamic = "force-dynamic";

/**
 * Resumo da manhã (Vercel: vercel.json · Netlify: netlify/functions/resumo-diario.mts):
 * "Hoje você tem 5 atendimentos · 2 aguardando confirmação".
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const today = todayLocal();
  const from = zonedToUtc(today, "00:00");
  const to = zonedToUtc(addDays(today, 1), "00:00");
  const bookings = await listBookings({ from, to, status: ["pending", "confirmed"] });
  const pending = await listBookings({ from: new Date(), status: ["pending"] });
  if (!bookings.length && !pending.length) return NextResponse.json({ sent: 0 });
  const first = bookings[0];
  const body = bookings.length
    ? `${bookings.length} atendimento${bookings.length > 1 ? "s" : ""} hoje · o primeiro às ${fmtTime(first.start_at)} (${first.customer_name}).` +
      (pending.length ? ` ${pending.length} aguardando confirmação.` : "")
    : `${pending.length} agendamento${pending.length > 1 ? "s" : ""} aguardando confirmação.`;
  const r = await sendPushToAll({ title: "Bom dia, Renata! ☀️", body, url: "/admin", tag: "daily" });
  return NextResponse.json(r);
}
