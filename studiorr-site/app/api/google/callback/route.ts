import { NextResponse, type NextRequest } from "next/server";
import { exchangeCode } from "@/lib/google";
import { listBookings, logActivity } from "@/lib/data";
import { syncBookingToGoogle } from "@/lib/google";
import { isAdmin } from "@/lib/auth";

export async function GET(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.redirect(new URL("/admin/login", request.url));
  const url = request.nextUrl;
  const back = (q: string) => {
    const res = NextResponse.redirect(new URL(`/admin/configuracoes?google=${q}`, request.url));
    res.cookies.delete("rr_gstate");
    return res;
  };
  if (url.searchParams.get("error")) return back("cancelado");
  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  if (!code || !state || state !== request.cookies.get("rr_gstate")?.value) return back("erro");
  try {
    const s = await exchangeCode(code, url.origin);
    await logActivity("google", `Google Agenda conectado${s.email ? ` (${s.email})` : ""}`);
    // Envia os próximos agendamentos para a agenda recém-conectada.
    const upcoming = await listBookings({ from: new Date(), status: ["pending", "confirmed"] });
    for (const b of upcoming.slice(0, 100)) await syncBookingToGoogle(b);
    return back("conectado");
  } catch (err) {
    console.error("[google] callback", err);
    return back("erro");
  }
}
