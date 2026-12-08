import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";

const DEV_SECRET = "studiorr-dev-secret-change-me-0000000000";

/** Segredo usado para assinar a sessão do painel e cifrar tokens do Google. */
export function sessionSecret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  // Em produção (Vercel, Netlify ou qualquer servidor) o segredo de exemplo nunca é usado.
  if (process.env.NODE_ENV === "production") {
    throw new Error("Defina SESSION_SECRET (mínimo 32 caracteres) nas variáveis de ambiente.");
  }
  return DEV_SECRET;
}

function key() {
  return createHash("sha256").update("enc:" + sessionSecret()).digest();
}

export function encrypt(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString("base64url");
}

export function decrypt(token: string) {
  const buf = Buffer.from(token, "base64url");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const data = buf.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

export function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function adminPassword() {
  const p = process.env.ADMIN_PASSWORD;
  if (p) return p;
  // A senha "studiorr" vale só no computador de desenvolvimento.
  if (process.env.NODE_ENV === "production") return null;
  return "studiorr";
}
