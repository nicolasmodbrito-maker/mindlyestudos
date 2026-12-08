"use client";

import * as React from "react";
import { BellOff, BellRing, Check, Loader2, Send, Share, SquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { subscribePushAction, testPushAction, unsubscribePushAction } from "@/app/admin/actions";

/** Registra o service worker do painel (necessário para notificações e para instalar como app). */
export function ServiceWorkerRegistrar() {
  React.useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);
  return null;
}

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

type Env = { supported: boolean; ios: boolean; standalone: boolean };

let envCache: Env | null = null;
function readEnv(): Env {
  if (!envCache) {
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Mac") && "ontouchend" in document);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    envCache = { supported, ios, standalone };
  }
  return envCache;
}
const subscribeNothing = () => () => {};

/** Recursos do aparelho (só no navegador; no servidor, null). */
function useEnv(): Env | null {
  return React.useSyncExternalStore(subscribeNothing, readEnv, () => null);
}

/** Cartão para ativar/desativar as notificações neste aparelho. */
export function PushManagerCard({ configured, devices }: { configured: boolean; devices: number }) {
  const env = useEnv();
  const [sub, setSub] = React.useState<PushSubscription | null | undefined>(undefined);
  const [busy, setBusy] = React.useState<"on" | "off" | "test" | null>(null);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  React.useEffect(() => {
    if (!env?.supported) return;
    const timeout = new Promise<null>((r) => setTimeout(() => r(null), 5000));
    Promise.race([navigator.serviceWorker.ready.then((reg) => reg.pushManager.getSubscription()), timeout]).then(setSub, () => setSub(null));
  }, [env?.supported]);

  const enable = async () => {
    if (!publicKey) return;
    setBusy("on");
    setMsg(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setMsg({ ok: false, text: "Permissão negada. Libere as notificações para este site nas configurações do navegador." });
        return;
      }
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
      const json = s.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
      const r = await subscribePushAction({ endpoint: json.endpoint, keys: json.keys });
      if (!r.ok) throw new Error(r.error);
      setSub(s);
      setMsg({ ok: true, text: "Pronto! Este aparelho vai receber um aviso a cada novo agendamento." });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Não foi possível ativar." });
    } finally {
      setBusy(null);
    }
  };

  const disable = async () => {
    if (!sub) return;
    setBusy("off");
    await unsubscribePushAction(sub.endpoint);
    await sub.unsubscribe().catch(() => {});
    setSub(null);
    setBusy(null);
    setMsg({ ok: true, text: "Notificações desativadas neste aparelho." });
  };

  const test = async () => {
    setBusy("test");
    const r = await testPushAction();
    setBusy(null);
    setMsg(r.ok ? { ok: true, text: `Notificação de teste enviada para ${r.data?.sent} aparelho(s).` } : { ok: false, text: r.error });
  };

  if (!configured || !publicKey) {
    return (
      <p className="rounded-2xl bg-cream/70 p-4 text-sm text-cocoa">
        As notificações ainda não estão configuradas no servidor. Gere as chaves VAPID e adicione-as na Vercel (passo a passo no README).
      </p>
    );
  }

  if (!env) return <Loader2 className="size-5 animate-spin text-taupe" />;

  if (env.ios && !env.standalone) {
    return (
      <div className="rounded-2xl border border-gold/30 bg-gold/8 p-4 text-sm leading-relaxed text-cocoa">
        <p className="font-semibold text-espresso">No iPhone, instale o painel primeiro:</p>
        <ol className="mt-2 grid gap-1.5">
          <li className="flex items-center gap-2">
            1. Abra este endereço no <b>Safari</b> e toque em <Share className="inline size-4" /> Compartilhar
          </li>
          <li className="flex items-center gap-2">
            2. Escolha <SquarePlus className="inline size-4" /> <b>Adicionar à Tela de Início</b>
          </li>
          <li>3. Abra o “Studio RR” pela tela de início e volte aqui para ativar.</li>
        </ol>
      </div>
    );
  }

  if (!env.supported) {
    return <p className="text-sm text-taupe">Este navegador não suporta notificações. Use o Chrome no Android/computador ou o app instalado no iPhone.</p>;
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {sub ? (
          <>
            <span className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-50 px-4 text-sm font-semibold text-emerald-800">
              <Check className="size-4" /> Ativas neste aparelho
            </span>
            <Button variant="outline" size="sm" onClick={test} disabled={!!busy}>
              {busy === "test" ? <Loader2 className="animate-spin" /> : <Send />} Enviar teste
            </Button>
            <Button variant="ghost" size="sm" onClick={disable} disabled={!!busy}>
              {busy === "off" ? <Loader2 className="animate-spin" /> : <BellOff />} Desativar
            </Button>
          </>
        ) : sub === undefined ? (
          <Loader2 className="size-5 animate-spin text-taupe" />
        ) : (
          <Button onClick={enable} disabled={!!busy} variant="gold">
            {busy === "on" ? <Loader2 className="animate-spin" /> : <BellRing />} Ativar notificações neste aparelho
          </Button>
        )}
      </div>
      <p className="text-xs text-taupe">
        {devices === 0 ? "Nenhum aparelho inscrito ainda." : `${devices} aparelho(s) inscrito(s).`} Ative em cada celular ou computador em que quiser
        receber os avisos.
      </p>
      {msg && (
        <p className={msg.ok ? "rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900" : "rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800"}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
