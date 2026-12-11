import "server-only";
import { enderecoBanco, naHospedagem } from "./ambiente";

/**
 * Banco de dados.
 * - Produção: Postgres (Neon, Supabase, Vercel Postgres…) via DATABASE_URL.
 * - Computador de desenvolvimento: PGlite (Postgres em WASM) salvo em ./.data/pglite.
 * As tabelas são criadas sozinhas na primeira consulta.
 */

type Linha = Record<string, unknown>;
type Executor = {
  query<T extends Linha = Linha>(texto: string, params?: unknown[]): Promise<T[]>;
  exec(texto: string): Promise<void>;
};

const g = globalThis as unknown as { __srDb?: Promise<Executor>; __srSchema?: Promise<void> };

async function criarExecutor(): Promise<Executor> {
  const url = enderecoBanco();
  if (url) {
    const { default: postgres } = await import("postgres");
    const sql = postgres(url, { max: 5, prepare: false, idle_timeout: 20, onnotice: () => {} });
    return {
      async query<T extends Linha>(texto: string, params: unknown[] = []) {
        return (await sql.unsafe(texto, params as never[])) as unknown as T[];
      },
      async exec(texto: string) {
        await sql.unsafe(texto);
      },
    };
  }
  if (naHospedagem()) throw new Error("DATABASE_URL não configurada.");

  const { PGlite } = await import("@electric-sql/pglite");
  const path = await import("node:path");
  const fs = await import("node:fs");
  const pasta = path.join(process.cwd(), ".data", "pglite");
  fs.mkdirSync(pasta, { recursive: true });
  const pg = new PGlite(pasta);
  await pg.waitReady;
  return {
    async query<T extends Linha>(texto: string, params: unknown[] = []) {
      return (await pg.query<T>(texto, params)).rows;
    },
    async exec(texto: string) {
      await pg.exec(texto);
    },
  };
}

function executor() {
  g.__srDb ??= criarExecutor().catch((err) => {
    g.__srDb = undefined;
    throw err;
  });
  return g.__srDb;
}

const SCHEMA = /* sql */ `
SELECT pg_advisory_xact_lock(820417);
CREATE TABLE IF NOT EXISTS pedidos (
  id TEXT PRIMARY KEY,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'novo',
  dados JSONB NOT NULL
);
CREATE INDEX IF NOT EXISTS pedidos_criado_idx ON pedidos (criado_em DESC);
CREATE TABLE IF NOT EXISTS ajustes (
  chave TEXT PRIMARY KEY,
  valor JSONB NOT NULL,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

async function garantirSchema() {
  g.__srSchema ??= (async () => {
    const db = await executor();
    await db.exec(SCHEMA);
    const { semearSeVazio } = await import("./dados");
    await semearSeVazio(db);
  })().catch((err) => {
    g.__srSchema = undefined;
    throw err;
  });
  return g.__srSchema;
}

export async function query<T extends Linha = Linha>(texto: string, params: unknown[] = []) {
  await garantirSchema();
  const db = await executor();
  return db.query<T>(texto, params);
}

export async function statusBanco(): Promise<{ estado: "ok" | "erro"; mensagem?: string }> {
  try {
    await query("select 1 as ok");
    return { estado: "ok" };
  } catch (err) {
    const mensagem = String((err as Error)?.message ?? err)
      .replace(/postgres(?:ql)?:\/\/\S+/gi, "[endereço do banco]")
      .slice(0, 200);
    return { estado: "erro", mensagem };
  }
}

export type { Executor };
