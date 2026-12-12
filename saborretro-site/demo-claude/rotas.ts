/**
 * Rotas da versão de uma página só (para abrir dentro do Claude).
 * O app de verdade usa caminhos ("/admin/pedidos/SR-1"); aqui cada tela vira uma âncora ("#pedido-SR-1").
 */
export type Rota = { tela: "site" } | { tela: "painel" } | { tela: "precos" } | { tela: "novo" } | { tela: "pedido"; id: string };

/** Caminho do app → âncora desta página. Âncoras do próprio site (#orcamento, #pacotes…) passam direto. */
export function paraAncora(destino: string): string {
  const [base, ancora] = destino.split("#");
  const caminho = base.replace(/\/+$/, "") || "/";
  if (caminho === "/") return ancora ? `#${ancora}` : "#inicio";
  if (caminho === "/admin" || caminho === "/admin/login") return "#painel";
  if (caminho === "/admin/precos") return "#precos";
  if (caminho === "/admin/pedidos/novo") return "#novo-pedido";
  const pedido = caminho.match(/^\/admin\/pedidos\/(.+)$/);
  if (pedido) return `#pedido-${decodeURIComponent(pedido[1])}`;
  return "#inicio";
}

export function rotaDaAncora(hash: string): Rota {
  const a = decodeURIComponent(hash.replace(/^#/, ""));
  if (a === "painel") return { tela: "painel" };
  if (a === "precos") return { tela: "precos" };
  if (a === "novo-pedido") return { tela: "novo" };
  if (a.startsWith("pedido-") && a.length > 7) return { tela: "pedido", id: a.slice(7) };
  return { tela: "site" };
}

/** Caminho equivalente no app de verdade (o que as telas do painel esperam de usePathname). */
export function caminhoDaRota(r: Rota): string {
  switch (r.tela) {
    case "painel":
      return "/admin";
    case "precos":
      return "/admin/precos";
    case "novo":
      return "/admin/pedidos/novo";
    case "pedido":
      return `/admin/pedidos/${r.id}`;
    default:
      return "/";
  }
}

export function inscreverAncora(aoMudar: () => void) {
  window.addEventListener("hashchange", aoMudar);
  return () => window.removeEventListener("hashchange", aoMudar);
}

export const ancoraAtual = () => window.location.hash;

export function irPara(destino: string) {
  window.location.hash = paraAncora(destino);
}
