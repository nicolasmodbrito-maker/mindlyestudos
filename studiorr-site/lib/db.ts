import "server-only";

/**
 * Camada mínima de banco de dados.
 *
 * - Produção: Postgres (Neon, Supabase, Vercel Postgres…) via DATABASE_URL.
 * - Desenvolvimento: PGlite (Postgres em WASM) salvo em ./.data/pglite, sem instalar nada.
 *
 * O schema é criado automaticamente (idempotente) na primeira consulta.
 */

type Row = Record<string, unknown>;
type Executor = {
  query<T extends Row = Row>(text: string, params?: unknown[]): Promise<T[]>;
  exec(text: string): Promise<void>;
};

const g = globalThis as unknown as {
  __rrDb?: Promise<Executor>;
  __rrSchema?: Promise<void>;
};

/** Endereço do banco: DATABASE_URL, o que a Vercel cria ao ligar um banco (mesmo com prefixo) ou o do Netlify. */
export function databaseUrl(): string | undefined {
  const direct =
    process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NETLIFY_DB_URL || process.env.NETLIFY_DATABASE_URL;
  if (direct) return direct;
  for (const [key, value] of Object.entries(process.env)) {
    if (value && /(?:^|_)(?:DATABASE_URL|POSTGRES_URL)$/.test(key) && /^postgres(?:ql)?:\/\//.test(value)) return value;
  }
  return undefined;
}

/** Na hospedagem (Vercel/Netlify) o banco é obrigatório; no computador há o banco local. */
export function databaseMissing() {
  return !databaseUrl() && !!(process.env.VERCEL || process.env.NETLIFY || process.env.SITE_ID);
}

/** Testa o banco sem expor senhas: "ok", "missing" ou a mensagem de erro (sem o endereço). */
export async function databaseStatus(): Promise<{ state: "ok" | "missing" | "error"; message?: string }> {
  if (databaseMissing()) return { state: "missing" };
  try {
    await query("select 1 as ok");
    return { state: "ok" };
  } catch (err) {
    const message = String((err as Error)?.message ?? err)
      .replace(/postgres(?:ql)?:\/\/\S+/gi, "[endereço do banco]")
      .slice(0, 200);
    return { state: "error", message };
  }
}

async function createExecutor(): Promise<Executor> {
  const url = databaseUrl();
  if (url) {
    const { default: postgres } = await import("postgres");
    const sql = postgres(url, {
      max: 5,
      prepare: false, // compatível com poolers (pgbouncer / Supabase / Neon)
      idle_timeout: 20,
      onnotice: () => {}, // "já existe, pulando" do CREATE TABLE IF NOT EXISTS
      types: {
        // devolve bigint como number
        bigint: postgres.BigInt,
      },
    });
    return {
      async query<T extends Row>(text: string, params: unknown[] = []) {
        const rows = await sql.unsafe(text, params as never[]);
        return rows as unknown as T[];
      },
      async exec(text: string) {
        await sql.unsafe(text);
      },
    };
  }

  if (process.env.VERCEL || process.env.NETLIFY || process.env.SITE_ID) {
    throw new Error(
      "DATABASE_URL não configurada. Crie um banco Postgres (ex.: Neon) e defina DATABASE_URL nas variáveis de ambiente da hospedagem.",
    );
  }

  // Sem banco configurado: banco local em ./.data (só para rodar no computador).
  const { PGlite } = await import("@electric-sql/pglite");
  const path = await import("node:path");
  const fs = await import("node:fs");
  const dir = path.join(process.cwd(), ".data", "pglite");
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch {
    throw new Error("DATABASE_URL não configurada e não há onde criar o banco local. Defina DATABASE_URL.");
  }
  const pg = new PGlite(dir);
  await pg.waitReady;
  return {
    async query<T extends Row>(text: string, params: unknown[] = []) {
      const res = await pg.query<T>(text, params);
      return res.rows;
    },
    async exec(text: string) {
      await pg.exec(text);
    },
  };
}

function executor() {
  g.__rrDb ??= createExecutor().catch((err) => {
    g.__rrDb = undefined; // tenta de novo na próxima consulta
    throw err;
  });
  return g.__rrDb;
}

// Tudo num só comando = uma transação; a trava evita que dois servidores criem as tabelas ao mesmo tempo.
const SCHEMA = /* sql */ `
SELECT pg_advisory_xact_lock(727200);
CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  duration_min INTEGER NOT NULL DEFAULT 60,
  price_cents INTEGER,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  service_id INTEGER REFERENCES services(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  internal_notes TEXT NOT NULL DEFAULT '',
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  source TEXT NOT NULL DEFAULT 'site',
  price_cents INTEGER,
  google_event_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS bookings_start_idx ON bookings (start_at);
CREATE INDEX IF NOT EXISTS bookings_phone_idx ON bookings (customer_phone);

CREATE TABLE IF NOT EXISTS blocks (
  id SERIAL PRIMARY KEY,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customers (
  phone TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activity (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL,
  message TEXT NOT NULL,
  booking_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

async function ensureSchema() {
  g.__rrSchema ??= (async () => {
    const db = await executor();
    await db.exec(SCHEMA);
    const { seedIfEmpty } = await import("./seed");
    await seedIfEmpty(db);
  })().catch((err) => {
    g.__rrSchema = undefined;
    throw err;
  });
  return g.__rrSchema;
}

export async function query<T extends Row = Row>(text: string, params: unknown[] = []) {
  await ensureSchema();
  const db = await executor();
  return db.query<T>(text, params);
}

export async function queryOne<T extends Row = Row>(text: string, params: unknown[] = []) {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export type { Executor };
