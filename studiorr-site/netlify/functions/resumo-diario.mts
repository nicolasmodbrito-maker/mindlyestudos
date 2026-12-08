/**
 * Netlify Scheduled Function: dispara o resumo do dia (notificação no celular)
 * de terça a sábado às 7h30 de Brasília (10h30 UTC). Equivale ao cron do vercel.json.
 */
export default async () => {
  const base = (process.env.APP_URL || process.env.URL || "").replace(/\/$/, "");
  const secret = process.env.CRON_SECRET;
  if (!base || !secret) {
    console.log("[resumo-diario] defina APP_URL (ou URL) e CRON_SECRET para enviar o resumo");
    return;
  }
  const res = await fetch(`${base}/api/cron/daily`, { headers: { authorization: `Bearer ${secret}` } });
  console.log("[resumo-diario]", res.status, await res.text());
};

export const config = { schedule: "30 10 * * 2-6" };
