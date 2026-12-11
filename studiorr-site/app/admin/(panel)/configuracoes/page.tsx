import { headers } from "next/headers";
import { BellRing, CalendarCheck2, CalendarOff, Clock, KeyRound, Link2, Settings2, Smartphone } from "lucide-react";
import { requirePanel } from "@/lib/auth";
import { getSettings, listPushSubscriptions, listUpcomingBlocks } from "@/lib/data";
import { appUrl, getGoogleSettings, googleConfigured } from "@/lib/google";
import { pushConfigured } from "@/lib/push";
import { feedToken } from "@/lib/feed";
import { PageHeader } from "@/components/admin/shell";
import { BlocksManager, GoogleConnected, HoursForm, RulesForm } from "@/components/admin/settings-forms";
import { PushManagerCard } from "@/components/admin/push";
import { CopyField, Flash } from "@/components/admin/bits";
import { GoogleIcon } from "@/components/site/icons";

export const metadata = { title: "Configurações" };

const FLASH: Record<string, { tone: "ok" | "error" | "info"; text: string }> = {
  conectado: { tone: "ok", text: "Google Agenda conectado! Seus agendamentos já estão indo para a agenda do celular." },
  erro: { tone: "error", text: "Não foi possível conectar ao Google. Tente de novo; se persistir, confira as credenciais no README." },
  cancelado: { tone: "info", text: "Conexão com o Google cancelada." },
  "nao-configurado": { tone: "info", text: "Falta configurar GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET no servidor (veja o README)." },
};

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePanel();
  const sp = await searchParams;
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost:3000"}`;
  const [settings, google, subs, blocks] = await Promise.all([getSettings(), getGoogleSettings(), listPushSubscriptions(), listUpcomingBlocks()]);
  const feed = `${appUrl(origin)}/api/calendar/${feedToken()}.ics`;
  const flash = typeof sp.google === "string" ? FLASH[sp.google] : undefined;

  return (
    <>
      <PageHeader title="Configurações" subtitle="Horários, agenda online, Google Agenda e notificações." />
      {flash && <Flash tone={flash.tone}>{flash.text}</Flash>}

      <nav className="no-scrollbar -mx-4 mb-6 flex gap-1.5 overflow-x-auto px-4 lg:hidden" aria-label="Seções">
        {[
          ["#google", "Google Agenda"],
          ["#notificacoes", "Notificações"],
          ["#horarios", "Horários"],
          ["#bloqueios", "Folgas"],
          ["#regras", "Agenda online"],
          ["#app", "Instalar app"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="shrink-0 rounded-full bg-[#fffdfb] px-4 py-2 text-xs font-semibold text-cocoa">
            {label}
          </a>
        ))}
      </nav>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-start">
        <Card id="google" icon={CalendarCheck2} title="Google Agenda" lead="Cada agendamento vira um evento na agenda do seu celular, com lembrete 1 hora e 15 minutos antes. Remarcou ou cancelou aqui? A agenda acompanha.">
          {!googleConfigured() ? (
            <p className="rounded-2xl bg-cream/70 p-4 text-sm text-cocoa">
              Para ativar, crie as credenciais OAuth no Google Cloud e adicione <code>GOOGLE_CLIENT_ID</code> e <code>GOOGLE_CLIENT_SECRET</code> na Vercel. O
              passo a passo está no README do projeto. Enquanto isso, use a assinatura da agenda logo abaixo.
            </p>
          ) : google ? (
            <GoogleConnected
              email={google.email}
              calendarId={google.calendarId}
              blockBusy={google.blockBusy}
              connectedAt={google.connectedAt}
              lastSyncAt={google.lastSyncAt}
              lastError={google.lastError}
            />
          ) : (
            <a
              href="/api/google/connect"
              className="inline-flex h-12 items-center gap-3 rounded-full border border-espresso/15 bg-white px-6 text-sm font-semibold shadow-sm transition-colors hover:border-gold"
            >
              <GoogleIcon className="size-5" /> Conectar com o Google Agenda
            </a>
          )}
          <div className="mt-6 border-t border-border pt-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Link2 className="size-4 text-gold" /> Assinar a agenda (alternativa simples)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-taupe">
              Funciona em qualquer celular, sem configurar nada no Google Cloud. Atualiza sozinha a cada algumas horas (no Google, pode levar até 12h). Não
              compartilhe este link.
            </p>
            <div className="mt-3">
              <CopyField value={feed} label="Copiar link da agenda" />
            </div>
            <div className="mt-3 grid gap-2 text-xs text-cocoa sm:grid-cols-2">
              <a href={feed.replace(/^https?:/, "webcal:")} className="rounded-xl bg-cream/60 px-3 py-2.5 hover:bg-cream">
                <b>iPhone:</b> toque aqui e confirme “Assinar”.
              </a>
              <a
                href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(feed.replace(/^https?:/, "webcal:"))}`}
                target="_blank"
                rel="noopener"
                className="rounded-xl bg-cream/60 px-3 py-2.5 hover:bg-cream"
              >
                <b>Google Agenda:</b> abra no computador e clique em “Adicionar”.
              </a>
            </div>
          </div>
        </Card>

        <Card id="notificacoes" icon={BellRing} title="Notificações" lead="Receba um aviso no celular a cada novo agendamento pelo site, e um resumo do dia toda manhã (terça a sábado, 7h30).">
          <PushManagerCard configured={pushConfigured()} devices={subs.length} />
        </Card>

        <Card id="horarios" icon={Clock} title="Horário de funcionamento" lead="Define os horários oferecidos no site e o que aparece no rodapé.">
          <HoursForm initial={settings.hours} />
        </Card>

        <Card id="bloqueios" icon={CalendarOff} title="Folgas e bloqueios" lead="Feriados, cursos, almoço ou um compromisso: esses horários somem do agendamento online.">
          <BlocksManager blocks={blocks} />
        </Card>

        <Card id="regras" icon={Settings2} title="Agendamento online" lead="Como as clientes podem marcar pelo site.">
          <RulesForm initial={settings.rules} />
        </Card>

        <div className="grid min-w-0 content-start gap-6">
          <Card id="app" icon={Smartphone} title="Instalar o painel no celular" lead="O painel funciona como um aplicativo, com ícone na tela inicial.">
            <ul className="grid gap-3 text-sm leading-relaxed text-cocoa">
              <li className="rounded-2xl bg-cream/50 p-4">
                <b>iPhone (Safari):</b> toque em Compartilhar → “Adicionar à Tela de Início”. Abra pelo ícone para ativar as notificações.
              </li>
              <li className="rounded-2xl bg-cream/50 p-4">
                <b>Android (Chrome):</b> menu ⋮ → “Instalar app” ou “Adicionar à tela inicial”.
              </li>
            </ul>
          </Card>
          <Card id="seguranca" icon={KeyRound} title="Acesso e segurança">
            <ul className="grid gap-2 text-sm text-cocoa">
              <li className="flex items-start gap-2">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${process.env.ADMIN_PASSWORD ? "bg-emerald-500" : "bg-amber-500"}`} />
                {process.env.ADMIN_PASSWORD
                  ? "Senha própria definida. Para trocar, altere ADMIN_PASSWORD na Vercel."
                  : "Usando a senha de desenvolvimento. Defina ADMIN_PASSWORD na Vercel antes de publicar."}
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-stone-400" />O acesso fica salvo por 30 dias em cada aparelho. Para desconectar todos, troque o
                SESSION_SECRET.
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

function Card({
  id,
  icon: Icon,
  title,
  lead,
  children,
}: {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  lead?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 rounded-3xl border border-espresso/8 bg-[#fffdfb] p-5 sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream text-gold">
          <Icon className="size-5" />
        </span>
        <div>
          <h2 className="font-serif text-[1.7rem] leading-tight">{title}</h2>
          {lead && <p className="mt-1 text-sm leading-relaxed text-taupe">{lead}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
