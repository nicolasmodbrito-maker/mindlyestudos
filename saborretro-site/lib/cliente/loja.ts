/**
 * Loja de dados do painel (roda no navegador).
 * - modo "banco": conversa com as rotas /api/admin (Postgres no servidor);
 * - modo "demo":  guarda tudo no navegador (localStorage), com pedidos fictícios de exemplo.
 * Os componentes leem com useSyncExternalStore e nunca sabem qual dos dois está por trás.
 */
import type { AlteracaoPedido, NovoPedido, Pedido, Regras } from "../tipos";
import { aplicarAlteracao, criarPedido } from "../pedidos";
import { completarRegras, REGRAS_PADRAO } from "../regras-padrao";
import { pedidosDeExemplo } from "../exemplos";
import { calcularOrcamento } from "../precificacao";
import { escreverMensagemLocal } from "../mensagem-local";

export type ModoDados = "banco" | "demo";

export interface Estado {
  pedidos: Pedido[];
  regras: Regras;
}

export interface Loja {
  modo: ModoDados;
  inscrever(cb: () => void): () => void;
  estado(): Estado | null;
  recarregar(): Promise<void>;
  criar(dados: NovoPedido, origem: "site" | "painel"): Promise<Pedido>;
  alterar(id: string, a: AlteracaoPedido): Promise<Pedido>;
  excluir(id: string): Promise<void>;
  salvarRegras(r: Regras): Promise<Regras>;
  /** demo: volta tudo ao início (pedidos de exemplo e regras de exemplo) */
  recomecar(): Promise<void>;
  /** banco: apaga os pedidos fictícios */
  removerExemplos(): Promise<number>;
}

export class ErroLoja extends Error {}

const ordenar = (ps: Pedido[]) => ps.slice().sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));

/* ───────────────────────────── navegador (demonstração) */

const K_PEDIDOS = "saborretro:pedidos:v1";
const K_REGRAS = "saborretro:regras:v1";
const K_SEMEADO = "saborretro:semeado:v1";

function ler<T>(chave: string): T | null {
  try {
    const s = localStorage.getItem(chave);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
}
function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    throw new ErroLoja("O navegador não deixou salvar (modo anônimo ou armazenamento cheio).");
  }
}

let cacheLocal: Estado | null = null;
const ouvintesLocal = new Set<() => void>();

function carregarLocal(): Estado {
  const regras = completarRegras(ler<Partial<Regras>>(K_REGRAS));
  let pedidos = ler<Pedido[]>(K_PEDIDOS) ?? [];
  if (!localStorage.getItem(K_SEMEADO)) {
    pedidos = [...pedidos, ...pedidosDeExemplo(regras)];
    try {
      localStorage.setItem(K_PEDIDOS, JSON.stringify(pedidos));
      localStorage.setItem(K_SEMEADO, "1");
    } catch {}
  }
  return { pedidos: ordenar(pedidos), regras };
}

function emitirLocal() {
  cacheLocal = null;
  for (const f of ouvintesLocal) f();
}

function salvarPedidosLocal(ps: Pedido[]) {
  gravar(K_PEDIDOS, ps);
  emitirLocal();
}

export const lojaLocal: Loja = {
  modo: "demo",
  inscrever(cb) {
    ouvintesLocal.add(cb);
    const aoMudar = (e: StorageEvent) => {
      if (!e.key || e.key.startsWith("saborretro:")) {
        cacheLocal = null;
        cb();
      }
    };
    window.addEventListener("storage", aoMudar);
    return () => {
      ouvintesLocal.delete(cb);
      window.removeEventListener("storage", aoMudar);
    };
  },
  estado() {
    if (typeof window === "undefined") return null;
    cacheLocal ??= carregarLocal();
    return cacheLocal;
  },
  async recarregar() {
    emitirLocal();
  },
  async criar(dados, origem) {
    const atual = carregarLocal();
    const p = criarPedido(dados, origem);
    salvarPedidosLocal([p, ...atual.pedidos]);
    return p;
  },
  async alterar(id, a) {
    const atual = carregarLocal();
    const velho = atual.pedidos.find((p) => p.id === id);
    if (!velho) throw new ErroLoja("Pedido não encontrado.");
    const novo = aplicarAlteracao(velho, a);
    salvarPedidosLocal(atual.pedidos.map((p) => (p.id === id ? novo : p)));
    return novo;
  },
  async excluir(id) {
    salvarPedidosLocal(carregarLocal().pedidos.filter((p) => p.id !== id));
  },
  async salvarRegras(r) {
    const atual = carregarLocal().regras;
    const nova: Regras = { ...r, versao: atual.versao + 1, configurado: true, atualizadoEm: new Date().toISOString() };
    gravar(K_REGRAS, nova);
    emitirLocal();
    return nova;
  },
  async recomecar() {
    localStorage.removeItem(K_REGRAS);
    localStorage.removeItem(K_PEDIDOS);
    localStorage.removeItem(K_SEMEADO);
    emitirLocal();
  },
  async removerExemplos() {
    const atual = carregarLocal();
    const resto = atual.pedidos.filter((p) => p.origem !== "exemplo");
    salvarPedidosLocal(resto);
    return atual.pedidos.length - resto.length;
  },
};

/** Regras da demonstração (para o site público mostrar os preços que o "dono" configurou neste navegador). */
let regrasCruas: string | null | undefined;
let regrasCache: Regras = REGRAS_PADRAO;
export function regrasDaDemonstracao(): Regras {
  let cru: string | null = null;
  try {
    cru = localStorage.getItem(K_REGRAS);
  } catch {}
  if (cru !== regrasCruas) {
    regrasCruas = cru;
    try {
      regrasCache = completarRegras(cru ? JSON.parse(cru) : null);
    } catch {
      regrasCache = REGRAS_PADRAO;
    }
  }
  return regrasCache;
}

/* ───────────────────────────── servidor (banco de dados) */

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, { ...init, headers: { "content-type": "application/json", ...init?.headers }, cache: "no-store" });
  } catch {
    throw new ErroLoja("Sem conexão. Confira a internet e tente de novo.");
  }
  if (r.status === 401) {
    // Sessão vencida: recarrega a página inteira no login (limpa o estado do painel).
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/admin/login";
    throw new ErroLoja("Sua sessão expirou. Entre de novo.");
  }
  const corpo = (await r.json().catch(() => ({}))) as T & { erro?: string };
  if (!r.ok) throw new ErroLoja(corpo.erro ?? `Erro ${r.status}`);
  return corpo;
}

export function criarLojaServidor(inicial: Estado | null): Loja {
  let estado = inicial ? { ...inicial, pedidos: ordenar(inicial.pedidos) } : null;
  const ouvintes = new Set<() => void>();
  const emitir = () => ouvintes.forEach((f) => f());
  const definir = (e: Estado) => {
    estado = { ...e, pedidos: ordenar(e.pedidos) };
    emitir();
  };
  const trocarPedido = (p: Pedido) => {
    if (!estado) return;
    const existe = estado.pedidos.some((x) => x.id === p.id);
    definir({ ...estado, pedidos: existe ? estado.pedidos.map((x) => (x.id === p.id ? p : x)) : [p, ...estado.pedidos] });
  };

  const loja: Loja = {
    modo: "banco",
    inscrever(cb) {
      ouvintes.add(cb);
      return () => ouvintes.delete(cb);
    },
    estado: () => estado,
    async recarregar() {
      const [{ pedidos }, { regras }] = await Promise.all([
        api<{ pedidos: Pedido[] }>("/api/admin/pedidos"),
        api<{ regras: Regras }>("/api/admin/regras"),
      ]);
      definir({ pedidos, regras: completarRegras(regras) });
    },
    async criar(dados) {
      const { pedido } = await api<{ pedido: Pedido }>("/api/admin/pedidos", { method: "POST", body: JSON.stringify(dados) });
      trocarPedido(pedido);
      return pedido;
    },
    async alterar(id, a) {
      const { pedido } = await api<{ pedido: Pedido }>(`/api/admin/pedidos/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(a),
      });
      trocarPedido(pedido);
      return pedido;
    },
    async excluir(id) {
      await api(`/api/admin/pedidos/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (estado) definir({ ...estado, pedidos: estado.pedidos.filter((p) => p.id !== id) });
    },
    async salvarRegras(r) {
      const { regras } = await api<{ regras: Regras }>("/api/admin/regras", { method: "PUT", body: JSON.stringify(r) });
      if (estado) definir({ ...estado, regras: completarRegras(regras) });
      return regras;
    },
    async recomecar() {},
    async removerExemplos() {
      const { apagados } = await api<{ apagados: number }>("/api/admin/exemplos", { method: "DELETE" });
      await loja.recarregar();
      return apagados;
    },
  };
  return loja;
}

/* ───────────────────────────── redator (IA) */

export interface Escrita {
  texto: string;
  motor: "claude" | "local";
  valor: number;
  aviso?: string;
}

/** Pede a mensagem ao servidor (Claude, se configurado). Sem conexão, escreve aqui mesmo com o redator automático. */
export async function escreverMensagem(pedido: Pedido, regras: Regras, opcoes: { valor?: number; variacao?: number; modo: ModoDados }): Promise<Escrita> {
  try {
    const r = await fetch("/api/admin/ia", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        pedido: { id: pedido.id, cliente: pedido.cliente, evento: pedido.evento },
        regras: opcoes.modo === "demo" ? regras : undefined,
        valor: opcoes.valor,
        variacao: opcoes.variacao ?? 0,
      }),
    });
    const corpo = (await r.json()) as Escrita & { erro?: string };
    if (r.ok && corpo.texto) return corpo;
    throw new Error(corpo.erro);
  } catch {
    const o = calcularOrcamento(pedido.evento, regras);
    const valor = opcoes.valor && opcoes.valor > 0 ? opcoes.valor : o.total;
    return {
      texto: escreverMensagemLocal({ pedido, regras, orcamento: o, valor, variacao: opcoes.variacao }),
      motor: "local",
      valor,
      aviso: "Sem conexão com o servidor: mensagem escrita pelo redator automático.",
    };
  }
}
