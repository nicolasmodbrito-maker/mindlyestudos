import "server-only";
import { decrypt, encrypt } from "./secrets";
import { deleteSetting, getSetting, setSetting, updateBooking, type Booking } from "./data";
import { BUSINESS } from "./business";
import { TZ } from "./time";
import { formatPhone } from "./phone";

/**
 * Integração direta com a API do Google Agenda (OAuth 2.0, sem SDK).
 * - Cada agendamento vira um evento na agenda da Renata (com lembretes no celular).
 * - Compromissos pessoais da agenda bloqueiam horários no site (opcional).
 */

const SCOPES = ["openid", "email", "https://www.googleapis.com/auth/calendar.events"];
const API = "https://www.googleapis.com/calendar/v3";

export type GoogleSettings = {
  refreshToken: string; // cifrado
  email: string;
  calendarId: string;
  blockBusy: boolean;
  connectedAt: string;
  lastError?: string | null;
  lastSyncAt?: string | null;
};

export function googleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function appUrl(fallbackOrigin?: string) {
  const env = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (env) return env.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.URL) return process.env.URL.replace(/\/$/, ""); // Netlify
  return (fallbackOrigin ?? "http://localhost:3000").replace(/\/$/, "");
}

export function redirectUri(origin?: string) {
  return `${appUrl(origin)}/api/google/callback`;
}

export function authUrl(state: string, origin?: string) {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: redirectUri(origin),
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

export async function getGoogleSettings() {
  return getSetting<GoogleSettings>("google");
}

export async function exchangeCode(code: string, origin?: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: redirectUri(origin),
      grant_type: "authorization_code",
    }),
  });
  const json = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };
  if (!res.ok || !json.access_token) throw new Error(json.error_description || json.error || "Falha no login Google");
  if (!json.refresh_token) {
    throw new Error("O Google não devolveu o refresh token. Remova o acesso em myaccount.google.com/permissions e conecte de novo.");
  }
  let email = "";
  try {
    const u = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { authorization: `Bearer ${json.access_token}` },
    });
    email = ((await u.json()) as { email?: string }).email ?? "";
  } catch {}
  const previous = await getGoogleSettings();
  const settings: GoogleSettings = {
    refreshToken: encrypt(json.refresh_token),
    email,
    calendarId: previous?.calendarId || "primary",
    blockBusy: previous?.blockBusy ?? true,
    connectedAt: new Date().toISOString(),
    lastError: null,
  };
  await setSetting("google", settings);
  tokenCache = { token: json.access_token, exp: Date.now() + (json.expires_in ?? 3000) * 1000 - 60_000 };
  return settings;
}

export async function disconnectGoogle() {
  const s = await getGoogleSettings();
  if (s) {
    try {
      await fetch("https://oauth2.googleapis.com/revoke", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ token: decrypt(s.refreshToken) }),
      });
    } catch {}
  }
  tokenCache = null;
  await deleteSetting("google");
}

let tokenCache: { token: string; exp: number } | null = null;

async function accessToken(s: GoogleSettings) {
  if (tokenCache && tokenCache.exp > Date.now()) return tokenCache.token;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      refresh_token: decrypt(s.refreshToken),
      grant_type: "refresh_token",
    }),
  });
  const json = (await res.json()) as { access_token?: string; expires_in?: number; error?: string; error_description?: string };
  if (!res.ok || !json.access_token) {
    throw new Error(json.error_description || json.error || "Não foi possível renovar o acesso ao Google");
  }
  tokenCache = { token: json.access_token, exp: Date.now() + (json.expires_in ?? 3000) * 1000 - 60_000 };
  return tokenCache.token;
}

async function gfetch(s: GoogleSettings, path: string, init: RequestInit = {}) {
  const token = await accessToken(s);
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...(init.headers ?? {}) },
    cache: "no-store",
  });
  return res;
}

async function recordError(s: GoogleSettings, message: string | null) {
  await setSetting("google", { ...s, lastError: message, lastSyncAt: new Date().toISOString() });
}

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguardando confirmação",
  confirmed: "Confirmado",
  completed: "Concluído",
  no_show: "Não compareceu",
  cancelled: "Cancelado",
};
// Cores do Google Agenda: 5 = amarelo (pendente), 2 = verde-sálvia (confirmado), 8 = cinza.
const STATUS_COLOR: Record<string, string> = { pending: "5", confirmed: "2", completed: "8", no_show: "11" };

function eventBody(b: Booking) {
  const site = appUrl();
  const phone = formatPhone(b.customer_phone);
  const pending = b.status === "pending";
  return {
    summary: `${pending ? "⏳ " : "💅 "}${b.service_name} · ${b.customer_name}`,
    description: [
      `Cliente: ${b.customer_name}`,
      `WhatsApp: ${phone} — https://wa.me/${b.customer_phone}`,
      `Serviço: ${b.service_name}`,
      `Status: ${STATUS_LABEL[b.status] ?? b.status}`,
      b.notes ? `Observações da cliente: ${b.notes}` : "",
      "",
      `Abrir no painel: ${site}/admin/agendamentos?id=${b.id}`,
    ]
      .filter((l) => l !== null)
      .join("\n"),
    location: `${BUSINESS.name} — ${BUSINESS.address.full}`,
    start: { dateTime: new Date(b.start_at).toISOString(), timeZone: TZ },
    end: { dateTime: new Date(b.end_at).toISOString(), timeZone: TZ },
    colorId: STATUS_COLOR[b.status] ?? "2",
    reminders: {
      useDefault: false,
      overrides: [
        { method: "popup", minutes: 60 },
        { method: "popup", minutes: 15 },
      ],
    },
    extendedProperties: { private: { studiorrBookingId: b.id } },
  };
}

/** Cria, atualiza ou remove o evento do agendamento no Google Agenda. Nunca lança erro. */
export async function syncBookingToGoogle(b: Booking): Promise<{ ok: boolean; error?: string }> {
  if (!googleConfigured()) return { ok: false, error: "Google não configurado" };
  const s = await getGoogleSettings();
  if (!s) return { ok: false, error: "Agenda não conectada" };
  const cal = encodeURIComponent(s.calendarId || "primary");
  try {
    if (b.status === "cancelled") {
      if (b.google_event_id) {
        const res = await gfetch(s, `/calendars/${cal}/events/${encodeURIComponent(b.google_event_id)}`, { method: "DELETE" });
        if (!res.ok && res.status !== 404 && res.status !== 410) throw new Error(`Google respondeu ${res.status}`);
        await updateBooking(b.id, { google_event_id: null });
      }
      await recordError(s, null);
      return { ok: true };
    }
    if (b.google_event_id) {
      const res = await gfetch(s, `/calendars/${cal}/events/${encodeURIComponent(b.google_event_id)}`, {
        method: "PATCH",
        body: JSON.stringify(eventBody(b)),
      });
      if (res.ok) {
        await recordError(s, null);
        return { ok: true };
      }
      if (res.status !== 404 && res.status !== 410) throw new Error(`Google respondeu ${res.status}: ${await res.text()}`);
    }
    const res = await gfetch(s, `/calendars/${cal}/events`, { method: "POST", body: JSON.stringify(eventBody(b)) });
    if (!res.ok) throw new Error(`Google respondeu ${res.status}: ${await res.text()}`);
    const ev = (await res.json()) as { id: string };
    await updateBooking(b.id, { google_event_id: ev.id });
    await recordError(s, null);
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[google] sync falhou", message);
    await recordError(s, message.slice(0, 300));
    return { ok: false, error: message };
  }
}

export async function deleteGoogleEvent(eventId: string) {
  const s = await getGoogleSettings();
  if (!s || !googleConfigured()) return;
  try {
    await gfetch(s, `/calendars/${encodeURIComponent(s.calendarId || "primary")}/events/${encodeURIComponent(eventId)}`, {
      method: "DELETE",
    });
  } catch {}
}

const busyCache = new Map<string, { at: number; busy: { start: number; end: number }[] }>();

/**
 * Compromissos da agenda pessoal que ocupam o horário (ignora eventos criados
 * pelo próprio site, eventos marcados como "livre" e eventos de dia inteiro).
 */
export async function googleBusy(from: Date, to: Date) {
  if (!googleConfigured()) return [];
  const s = await getGoogleSettings();
  if (!s || !s.blockBusy) return [];
  const key = `${from.toISOString()}|${to.toISOString()}`;
  const hit = busyCache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.busy;
  try {
    const params = new URLSearchParams({
      timeMin: from.toISOString(),
      timeMax: to.toISOString(),
      singleEvents: "true",
      maxResults: "250",
      orderBy: "startTime",
    });
    const res = await gfetch(s, `/calendars/${encodeURIComponent(s.calendarId || "primary")}/events?${params}`);
    if (!res.ok) throw new Error(`Google respondeu ${res.status}`);
    const json = (await res.json()) as {
      items?: {
        status?: string;
        transparency?: string;
        start?: { dateTime?: string };
        end?: { dateTime?: string };
        extendedProperties?: { private?: Record<string, string> };
      }[];
    };
    const busy = (json.items ?? [])
      .filter(
        (e) =>
          e.status !== "cancelled" &&
          e.transparency !== "transparent" &&
          e.start?.dateTime &&
          e.end?.dateTime &&
          !e.extendedProperties?.private?.studiorrBookingId,
      )
      .map((e) => ({ start: Date.parse(e.start!.dateTime!), end: Date.parse(e.end!.dateTime!) }));
    busyCache.set(key, { at: Date.now(), busy });
    return busy;
  } catch (err) {
    console.error("[google] busy falhou", err);
    return [];
  }
}
