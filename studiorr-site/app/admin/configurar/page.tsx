import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { databaseStatus } from "@/lib/db";
import { Monogram } from "@/components/site/logo";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Banco de dados" };

const STEPS: React.ReactNode[] = [
  <>Entre em <b>vercel.com</b> e abra o projeto deste site.</>,
  <>No menu do projeto, clique em <b>Storage</b>.</>,
  <>Clique em <b>Create Database</b>, escolha <b>Neon</b> e depois <b>Continue</b>.</>,
  <>Escolha o plano <b>Free</b> e a região <b>Washington, D.C. (iad1)</b>, que é onde o site roda. Continue até <b>Create</b>.</>,
  <>Na tela de ligar ao projeto (<b>Connect Project</b>), deixe marcados <b>Development</b>, <b>Preview</b> e <b>Production</b> e clique em <b>Connect</b>.</>,
  <>Vá em <b>Deployments</b>, clique nos <b>⋯</b> do deploy mais recente, depois em <b>Redeploy</b> e confirme.</>,
  <>Quando aparecer <b>Ready</b>, volte aqui e toque em <b>Verificar de novo</b>.</>,
];

export default async function DatabaseSetupPage() {
  await requireAdmin();
  const status = await databaseStatus();

  return (
    <main className="min-h-dvh bg-[#f6f1ec] px-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] text-espresso">
      <div className="mx-auto max-w-xl">
        <Monogram className="size-12 text-espresso" />

        {status.state === "ok" ? (
          <>
            <h1 className="mt-7 font-serif text-4xl leading-tight font-light sm:text-5xl">Banco de dados ligado</h1>
            <p className="mt-3 text-cocoa">Tudo certo: agendamentos, clientes e configurações já ficam salvos.</p>
            <Link href="/admin" className="mt-8 inline-flex h-12 items-center rounded-full bg-espresso px-7 font-semibold text-ivory hover:bg-cocoa">
              Abrir o painel
            </Link>
          </>
        ) : (
          <>
            <h1 className="mt-7 font-serif text-4xl leading-tight font-light sm:text-5xl">
              {status.state === "missing" ? "Falta só ligar o banco de dados" : "O banco de dados não respondeu"}
            </h1>
            {status.state === "missing" ? (
              <p className="mt-3 text-cocoa">
                A senha está certa. O painel guarda agendamentos, clientes e horários num banco de dados, e este site ainda não tem
                um. Na Vercel isso leva uns 2 minutos, no plano gratuito do Neon:
              </p>
            ) : (
              <>
                <p className="mt-3 text-cocoa">
                  O banco está configurado, mas a conexão falhou. Se você acabou de ligar o banco, espere um minuto e verifique de
                  novo. Se continuar, confira em <b>Storage</b> se o banco Neon segue ligado a este projeto e faça um Redeploy.
                </p>
                {status.message && (
                  <p className="mt-4 rounded-2xl bg-cream px-4 py-3 font-mono text-xs break-words text-cocoa">{status.message}</p>
                )}
              </>
            )}

            {status.state === "missing" && (
              <ol className="mt-7 grid gap-3">
                {STEPS.map((step, i) => (
                  <li key={i} className="flex gap-3 rounded-2xl bg-ivory px-4 py-3.5 text-[0.95rem] leading-snug shadow-[0_1px_0_rgba(60,40,30,0.06)]">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-espresso text-xs font-bold text-gold-light">{i + 1}</span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="/admin/configurar" className="inline-flex h-12 items-center rounded-full bg-espresso px-7 font-semibold text-ivory hover:bg-cocoa">
                Verificar de novo
              </a>
              <form action={logoutAction}>
                <button type="submit" className="h-12 cursor-pointer rounded-full px-5 text-sm text-taupe hover:text-espresso">
                  Sair
                </button>
              </form>
            </div>
          </>
        )}

        <Link href="/" className="mt-10 inline-block text-sm text-taupe underline-offset-4 hover:underline">
          ← Voltar para o site
        </Link>
      </div>
    </main>
  );
}
