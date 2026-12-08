import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { authUrl, googleConfigured } from "@/lib/google";
import { isAdmin } from "@/lib/auth";

/** Inicia o login com Google (protegido pelo proxy: só a administradora chega aqui). */
export async function GET(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.redirect(new URL("/admin/login", request.url));
  if (!googleConfigured()) {
    return NextResponse.redirect(new URL("/admin/configuracoes?google=nao-configurado", request.url));
  }
  const state = randomBytes(16).toString("hex");
  const res = NextResponse.redirect(authUrl(state, request.nextUrl.origin));
  res.cookies.set("rr_gstate", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" });
  return res;
}
