import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { Monogram } from "@/components/site/logo";
import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await isAdmin()) redirect("/admin");
  const sp = await searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/admin") ? sp.next : "/admin";
  const devHint = !process.env.ADMIN_PASSWORD && process.env.NODE_ENV !== "production";

  return (
    <main className="grid min-h-dvh bg-[#f6f1ec] lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <Image src="/images/nails-nude.webp" alt="" fill priority sizes="55vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/20 to-transparent" />
        <div className="absolute inset-x-12 bottom-12 text-ivory">
          <p className="text-[0.7rem] font-semibold tracking-[0.3em] text-gold-light uppercase">Área da profissional</p>
          <p className="mt-4 max-w-md font-serif text-5xl leading-[1.02] font-light">
            Sua agenda, suas clientes e seus avisos <em>num só lugar</em>.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-sm">
          <Monogram className="size-14 text-espresso" />
          <h1 className="mt-8 font-serif text-5xl font-light">Olá, Renata</h1>
          <p className="mt-2 text-taupe">Entre com a senha do painel para ver seus agendamentos.</p>
          <LoginForm next={next} />
          {devHint && (
            <p className="mt-6 rounded-xl bg-cream px-4 py-3 text-xs text-cocoa">
              Ambiente de desenvolvimento: a senha padrão é <b>studiorr</b>. Em produção, defina <code>ADMIN_PASSWORD</code>.
            </p>
          )}
          <Link href="/" className="mt-10 inline-block text-sm text-taupe underline-offset-4 hover:underline">
            ← Voltar para o site
          </Link>
        </div>
      </div>
    </main>
  );
}
