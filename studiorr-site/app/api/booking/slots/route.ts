import { NextResponse, type NextRequest } from "next/server";
import { getService, getSettings } from "@/lib/data";
import { availableSlots, bookableDates } from "@/lib/availability";
import { isValidDate } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date") ?? "";
  const serviceId = Number(request.nextUrl.searchParams.get("serviceId"));
  if (!isValidDate(date) || !Number.isInteger(serviceId)) {
    return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 });
  }
  const [settings, service] = await Promise.all([getSettings(), getService(serviceId)]);
  if (!service || !service.active) return NextResponse.json({ error: "Serviço indisponível" }, { status: 404 });
  if (!settings.rules.onlineBooking || !bookableDates(settings).includes(date)) {
    return NextResponse.json({ slots: [] }, { headers: { "cache-control": "no-store" } });
  }
  const slots = await availableSlots(date, service.duration_min, { settings });
  return NextResponse.json({ slots }, { headers: { "cache-control": "no-store" } });
}
