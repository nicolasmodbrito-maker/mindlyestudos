import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { modoDados } from "@/lib/server/ambiente";
import { estaLogado } from "@/lib/server/auth";
import { lerRegras, salvarRegras } from "@/lib/server/dados";
import { validarRegras } from "@/lib/validar-regras";

export const dynamic = "force-dynamic";

async function barrar() {
  if (!(await estaLogado())) return NextResponse.json({ erro: "Faça login no painel." }, { status: 401 });
  if (modoDados() === "demo") return NextResponse.json({ erro: "No modo demonstração as regras ficam no navegador.", modo: "demo" }, { status: 409 });
  return null;
}

export async function GET() {
  const b = await barrar();
  if (b) return b;
  return NextResponse.json({ regras: await lerRegras() });
}

/** Salva a "lei" da IA. Cada gravação vira uma nova versão. */
export async function PUT(req: Request) {
  const b = await barrar();
  if (b) return b;
  const v = validarRegras(await req.json().catch(() => null));
  if (!v.ok) return NextResponse.json({ erro: v.erro }, { status: 400 });
  const regras = await salvarRegras(v.regras);
  revalidatePath("/");
  return NextResponse.json({ regras });
}
