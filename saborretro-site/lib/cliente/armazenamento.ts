/**
 * localStorage com reserva em memória.
 * Quando o navegador bloqueia o armazenamento (aba anônima, página aberta dentro de outra página),
 * a demonstração continua funcionando: os dados ficam na memória até a página ser recarregada.
 */
const memoria = new Map<string, string>();

function local(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export const armazenamento = {
  ler(chave: string): string | null {
    if (memoria.has(chave)) return memoria.get(chave) ?? null;
    try {
      return local()?.getItem(chave) ?? null;
    } catch {
      return null;
    }
  },
  gravar(chave: string, valor: string) {
    try {
      const s = local();
      if (s) {
        s.setItem(chave, valor);
        memoria.delete(chave);
        return;
      }
    } catch {
      // armazenamento cheio ou bloqueado: segue na memória
    }
    memoria.set(chave, valor);
  },
  apagar(chave: string) {
    memoria.delete(chave);
    try {
      local()?.removeItem(chave);
    } catch {}
  },
};
