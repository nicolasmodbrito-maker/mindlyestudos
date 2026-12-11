import { NextResponse } from "next/server";
import { databaseStatus } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Diagnóstico simples e sem segredos: o banco de dados está ligado? ("ok", "missing" ou "error") */
export async function GET() {
  const db = await databaseStatus();
  return NextResponse.json(
    { ok: db.state === "ok", database: db.state },
    { status: db.state === "ok" ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
