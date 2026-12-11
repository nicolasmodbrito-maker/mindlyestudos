/**
 * Sessão do painel (JWT HS256 em cookie httpOnly). Sem "server-only" porque o
 * proxy.ts também usa para validar o cookie.
 */
import { SignJWT, jwtVerify } from "jose";

export const COOKIE_SESSAO = "sr_painel";
export const DIAS_SESSAO = 30;

const chave = (segredo: string) => new TextEncoder().encode("sessao:" + segredo);

export async function assinarSessao(segredo: string) {
  return new SignJWT({ papel: "dono" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DIAS_SESSAO}d`)
    .sign(chave(segredo));
}

export async function sessaoValida(token: string | undefined, segredo: string | null) {
  if (!token || !segredo) return false;
  try {
    const { payload } = await jwtVerify(token, chave(segredo), { algorithms: ["HS256"] });
    return payload.papel === "dono";
  } catch {
    return false;
  }
}
