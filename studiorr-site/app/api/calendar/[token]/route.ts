import { NextResponse, type NextRequest } from "next/server";
import { listBookings } from "@/lib/data";
import { feedToken } from "@/lib/feed";
import { safeEqual } from "@/lib/secrets";
import { BUSINESS } from "@/lib/business";
import { formatPhone } from "@/lib/phone";

export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const stamp = (d: string | Date) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** Agenda privada no formato iCalendar: pode ser assinada no Google Agenda / iPhone. */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/calendar/[token]">) {
  const { token } = await ctx.params;
  if (!safeEqual(token.replace(/\.ics$/, ""), feedToken())) return new NextResponse("Not found", { status: 404 });
  const bookings = await listBookings({ from: new Date(Date.now() - 30 * 24 * 3600_000), status: ["pending", "confirmed", "completed"] });
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Studio RR//Agenda//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(BUSINESS.name + " — Agendamentos")}`,
    "X-WR-TIMEZONE:America/Sao_Paulo",
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
  ];
  for (const b of bookings) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${b.id}@studiorr`,
      `DTSTAMP:${stamp(b.updated_at)}`,
      `DTSTART:${stamp(b.start_at)}`,
      `DTEND:${stamp(b.end_at)}`,
      `SUMMARY:${esc(`${b.status === "pending" ? "⏳ " : ""}${b.service_name} · ${b.customer_name}`)}`,
      `DESCRIPTION:${esc(`WhatsApp: ${formatPhone(b.customer_phone)}\n${b.notes || ""}`)}`,
      `LOCATION:${esc(BUSINESS.address.full)}`,
      `STATUS:${b.status === "pending" ? "TENTATIVE" : "CONFIRMED"}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT60M",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(b.service_name)}`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return new NextResponse(lines.join("\r\n"), {
    headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "no-store" },
  });
}
