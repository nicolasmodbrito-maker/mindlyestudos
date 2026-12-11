import { NextResponse, type NextRequest } from "next/server";
import { segredoSessao } from "./lib/server/ambiente";
import { COOKIE_SESSAO, sessaoValida } from "./lib/server/sessao";

/** Protege o painel (/admin) e as rotas /api/admin. */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) return NextResponse.next();

  if (await sessaoValida(request.cookies.get(COOKIE_SESSAO)?.value, segredoSessao())) return NextResponse.next();

  if (pathname.startsWith("/api/")) return NextResponse.json({ erro: "Faça login no painel." }, { status: 401 });
  const url = request.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = pathname === "/admin" ? "" : `?voltar=${encodeURIComponent(pathname + request.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
