import "server-only";
import type { Executor } from "./db";
import { query } from "./db";
import { naHospedagem } from "./ambiente";
import type { AlteracaoPedido, NovoPedido, Pedido, Regras } from "../tipos";
import { aplicarAlteracao, criarPedido } from "../pedidos";
import { completarRegras, REGRAS_PADRAO } from "../regras-padrao";
import { pedidosDeExemplo } from "../exemplos";

type LinhaPedido = { dados: Pedido | string };

const ler = (l: LinhaPedido): Pedido => (typeof l.dados === "string" ? JSON.parse(l.dados) : l.dados);

/** Primeira vez: cria as regras de exemplo. No computador, também os pedidos de exemplo. */
export async function semearSeVazio(db: Executor) {
  const regras = await db.query<{ chave: string }>("SELECT chave FROM ajustes WHERE chave = 'regras'");
  if (!regras.length) {
    await db.query("INSERT INTO ajustes (chave, valor) VALUES ('regras', $1) ON CONFLICT (chave) DO NOTHING", [JSON.stringify(REGRAS_PADRAO)]);
  }
  const querExemplos = !naHospedagem() || process.env.CRIAR_EXEMPLOS === "1";
  if (!querExemplos) return;
  const feito = await db.query("SELECT chave FROM ajustes WHERE chave = 'exemplos'");
  if (feito.length) return;
  const qtd = await db.query<{ n: number }>("SELECT COUNT(*)::int AS n FROM pedidos");
  if (Number(qtd[0]?.n ?? 0) === 0) {
    for (const p of pedidosDeExemplo(REGRAS_PADRAO)) {
      await db.query("INSERT INTO pedidos (id, criado_em, atualizado_em, status, dados) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING", [
        p.id,
        p.criadoEm,
        p.atualizadoEm,
        p.status,
        JSON.stringify(p),
      ]);
    }
  }
  await db.query("INSERT INTO ajustes (chave, valor) VALUES ('exemplos', 'true') ON CONFLICT (chave) DO NOTHING");
}

export async function listarPedidos(): Promise<Pedido[]> {
  const linhas = await query<LinhaPedido>("SELECT dados FROM pedidos ORDER BY criado_em DESC LIMIT 2000");
  return linhas.map(ler);
}

export async function obterPedido(id: string): Promise<Pedido | null> {
  const linhas = await query<LinhaPedido>("SELECT dados FROM pedidos WHERE id = $1", [id]);
  return linhas[0] ? ler(linhas[0]) : null;
}

async function gravar(p: Pedido) {
  await query(
    `INSERT INTO pedidos (id, criado_em, atualizado_em, status, dados) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (id) DO UPDATE SET atualizado_em = EXCLUDED.atualizado_em, status = EXCLUDED.status, dados = EXCLUDED.dados`,
    [p.id, p.criadoEm, p.atualizadoEm, p.status, JSON.stringify(p)],
  );
}

export async function inserirPedido(dados: NovoPedido, origem: Pedido["origem"]): Promise<Pedido> {
  const p = criarPedido(dados, origem);
  await gravar(p);
  return p;
}

export async function alterarPedido(id: string, a: AlteracaoPedido): Promise<Pedido | null> {
  const atual = await obterPedido(id);
  if (!atual) return null;
  const novo = aplicarAlteracao(atual, a);
  await gravar(novo);
  return novo;
}

export async function excluirPedido(id: string) {
  await query("DELETE FROM pedidos WHERE id = $1", [id]);
}

export async function lerRegras(): Promise<Regras> {
  const linhas = await query<{ valor: Regras | string }>("SELECT valor FROM ajustes WHERE chave = 'regras'");
  const v = linhas[0]?.valor;
  return completarRegras(typeof v === "string" ? JSON.parse(v) : v);
}

export async function salvarRegras(r: Regras): Promise<Regras> {
  const atual = await lerRegras();
  const nova: Regras = { ...r, versao: atual.versao + 1, configurado: true, atualizadoEm: new Date().toISOString() };
  await query(
    `INSERT INTO ajustes (chave, valor, atualizado_em) VALUES ('regras', $1, NOW())
     ON CONFLICT (chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = NOW()`,
    [JSON.stringify(nova)],
  );
  return nova;
}
