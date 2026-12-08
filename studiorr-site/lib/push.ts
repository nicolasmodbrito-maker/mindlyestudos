import "server-only";
import webpush from "web-push";
import { deletePushSubscription, listPushSubscriptions } from "./data";

export function pushConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

let configured = false;
function setup() {
  if (configured || !pushConfigured()) return pushConfigured();
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:contato@studiorrnails.com.br",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  configured = true;
  return true;
}

export type PushPayload = { title: string; body: string; url?: string; tag?: string };

/** Envia para todos os aparelhos inscritos no painel. Remove inscrições expiradas. */
export async function sendPushToAll(payload: PushPayload) {
  if (!setup()) return { sent: 0, failed: 0, skipped: true };
  const subs = await listPushSubscriptions();
  let sent = 0;
  let failed = 0;
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(payload),
          { TTL: 60 * 60 * 12, urgency: "high" },
        );
        sent++;
      } catch (err) {
        failed++;
        const code = (err as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await deletePushSubscription(s.endpoint);
        else console.error("[push] falhou", code, (err as Error).message);
      }
    }),
  );
  return { sent, failed, skipped: false };
}
