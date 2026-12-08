import { NextResponse } from "next/server";
import { getSettings, listServices } from "@/lib/data";
import { bookableDates } from "@/lib/availability";

export const dynamic = "force-dynamic";

/** Serviços ativos e dias disponíveis para o agendamento online. */
export async function GET() {
  const [settings, services] = await Promise.all([getSettings(), listServices({ activeOnly: true })]);
  return NextResponse.json(
    {
      enabled: settings.rules.onlineBooking,
      services: services.map((s) => ({
        id: s.id,
        category: s.category,
        name: s.name,
        description: s.description,
        duration: s.duration_min,
        price: s.price_cents,
      })),
      dates: bookableDates(settings),
      hours: settings.hours,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
