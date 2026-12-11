import "server-only";

/** Limite simples de tentativas por IP (em memória: suficiente contra abuso casual). */
const baldes = new Map<string, number[]>();

export function dentroDoLimite(chave: string, maximo: number, janelaMs: number) {
  const agora = Date.now();
  const recentes = (baldes.get(chave) ?? []).filter((t) => agora - t < janelaMs);
  if (recentes.length >= maximo) {
    baldes.set(chave, recentes);
    return false;
  }
  recentes.push(agora);
  baldes.set(chave, recentes);
  if (baldes.size > 5000) for (const [k, v] of baldes) if (!v.some((t) => agora - t < janelaMs)) baldes.delete(k);
  return true;
}

/** Zera a contagem (ex.: depois de um login certo, só as tentativas erradas contam). */
export function liberar(chave: string) {
  baldes.delete(chave);
}

export function ipDe(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}
