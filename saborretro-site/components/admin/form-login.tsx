"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import { entrar } from "@/app/admin/login/actions";

export function FormLogin({ dica, demo, voltar }: { dica: string | null; demo: boolean; voltar: string }) {
  const [estado, acao, enviando] = useActionState(entrar, {});
  const [ver, setVer] = useState(false);

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* lado da marca */}
      <div className="relative hidden overflow-hidden bg-[radial-gradient(120%_90%_at_20%_10%,#ff8aa5_0%,#e9687f_28%,#a3243f_62%,#2e0f3a_100%)] lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_80%_80%,rgb(246_169_59/0.55),transparent_70%)]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="font-script text-[44px] leading-none texto-neon">
            Sabor Retrô
          </Link>
          <div className="relative mx-auto flex h-[46vh] w-full max-w-lg items-end justify-center">
            {[
              ["morango", -14, "-translate-x-[105%]", "h-[82%]"],
              ["uva", 4, "translate-x-0", "h-full"],
              ["maracuja", 13, "translate-x-[105%]", "h-[86%]"],
            ].map(([s, r, t, h]) => (
              <div key={s as string} className={`absolute bottom-0 aspect-[447/1404] ${h} ${t}`} style={{ rotate: `${r}deg` }}>
                <Image src={`/img/cone-${s}-p.webp`} alt="" fill sizes="160px" className="object-contain drop-shadow-[0_30px_40px_rgb(0_0_0/0.35)]" priority />
              </div>
            ))}
          </div>
          <div>
            <p className="font-display text-[clamp(40px,4.4vw,64px)] leading-[0.95] uppercase">
              Pedido chegou,
              <br />
              resposta pronta.
            </p>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/80">
              Cada orçamento do site chega aqui com o valor calculado pelas regras de vocês e uma mensagem pronta para mandar no WhatsApp.
            </p>
          </div>
        </div>
      </div>

      {/* formulário */}
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <Link href="/" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-cacau-2 hover:text-cacau">
          <ArrowLeft className="size-4" /> Voltar ao site
        </Link>
        <div className="m-auto w-full max-w-sm py-10">
          <p className="font-script text-[40px] leading-none text-morango-escuro lg:hidden">Sabor Retrô</p>
          <p className="rotulo mt-6 text-cacau-3 lg:mt-0">Área dos donos</p>
          <h1 className="mt-2 text-[32px] leading-tight font-bold tracking-tight">Entrar no painel</h1>
          <p className="mt-2 text-cacau-2">Pedidos, respostas da IA e a configuração de preços.</p>

          <form action={acao} className="mt-8 grid gap-4">
            <input type="hidden" name="voltar" value={voltar} />
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Senha</span>
              <span className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-cacau-3" />
                <input
                  name="senha"
                  type={ver ? "text" : "password"}
                  required
                  autoFocus
                  autoComplete="current-password"
                  placeholder="Digite a senha"
                  aria-invalid={!!estado.erro}
                  className="h-13 w-full rounded-2xl bg-white pr-12 pl-11 text-[16px] ring-1 ring-cacau/15 outline-none placeholder:text-cacau-3/70 focus:ring-2 focus:ring-cacau/60 aria-[invalid=true]:ring-morango-escuro/60"
                />
                <button
                  type="button"
                  onClick={() => setVer((v) => !v)}
                  className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-xl text-cacau-3 hover:bg-cacau/5 hover:text-cacau"
                  aria-label={ver ? "Esconder senha" : "Mostrar senha"}
                >
                  {ver ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </label>
            {estado.erro && (
              <p role="alert" className="rounded-2xl bg-[#ffe1ea] px-4 py-3 text-sm font-medium text-morango-escuro">
                {estado.erro}
              </p>
            )}
            <button
              type="submit"
              disabled={enviando}
              className="mt-1 inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-cacau text-[15px] font-semibold text-creme transition hover:bg-cacau/90 disabled:opacity-70"
            >
              {enviando ? <LoaderCircle className="size-4 animate-spin" /> : null}
              Entrar
              {!enviando && <ArrowRight className="size-4" />}
            </button>
          </form>

          {dica && (
            <div className="mt-6 rounded-2xl bg-[#fff0cf] px-4 py-3.5 text-sm text-[#7a4a00]">
              <strong className="font-semibold">{demo ? "Demonstração:" : "No computador:"}</strong> a senha é{" "}
              <code className="rounded-md bg-white/70 px-1.5 py-0.5 font-mono font-bold">{dica}</code>.
              {demo ? " Os dados ficam salvos só no navegador de quem testa." : " Para publicar, defina ADMIN_PASSWORD."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
