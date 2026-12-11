/**
 * Leitura das variáveis de ambiente (sem "server-only" porque o proxy.ts também usa).
 */

/** Endereço do banco: DATABASE_URL, o que a Vercel cria ao ligar um banco (mesmo com prefixo) ou o do Netlify. */
export function enderecoBanco(): string | undefined {
  const direto =
    process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NETLIFY_DB_URL || process.env.NETLIFY_DATABASE_URL;
  if (direto) return direto;
  for (const [chave, valor] of Object.entries(process.env)) {
    if (valor && /(?:^|_)(?:DATABASE_URL|POSTGRES_URL)$/.test(chave) && /^postgres(?:ql)?:\/\//.test(valor)) return valor;
  }
  return undefined;
}

export function naHospedagem() {
  return !!(process.env.VERCEL || process.env.NETLIFY || process.env.SITE_ID);
}

export type ModoDados = "banco" | "demo";

/**
 * "banco": pedidos e regras ficam no Postgres (produção) ou no banco local (computador).
 * "demo":  sem banco na hospedagem → tudo fica salvo no navegador de quem está testando.
 */
export function modoDados(): ModoDados {
  const forcado = (process.env.MODO_DEMO ?? "").toLowerCase();
  if (forcado === "1" || forcado === "true" || forcado === "sim") return "demo";
  if (enderecoBanco()) return "banco";
  return naHospedagem() ? "demo" : "banco";
}

export function producao() {
  return process.env.NODE_ENV === "production";
}

/** Chave do Claude configurada? (sem ela, o painel usa o redator automático local) */
export function claudeConfigurado() {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

const SEGREDO_DEV = "saborretro-dev-segredo-troque-0000000000";
const SEGREDO_DEMO = "saborretro-demo-segredo-publico-000000000";

/**
 * Segredo que assina o login do painel.
 * - SESSION_SECRET (32+ caracteres) sempre que existir;
 * - no computador, um segredo de desenvolvimento;
 * - no modo demonstração, um segredo fixo (não há dados no servidor para proteger);
 * - em produção com banco e sem SESSION_SECRET: ninguém entra (null).
 */
export function segredoSessao(): string | null {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (!producao()) return SEGREDO_DEV;
  if (modoDados() === "demo") return SEGREDO_DEMO;
  return null;
}

/** O segredo é "de verdade" (configurado pelo dono)? Necessário para liberar o Claude na hospedagem. */
export function segredoReal() {
  const s = process.env.SESSION_SECRET;
  return !!(s && s.length >= 32) || !producao();
}

/** Senha do painel: ADMIN_PASSWORD; "sorvete" no computador; "demo" no modo demonstração. */
export function senhaPainel(): string | null {
  const p = process.env.ADMIN_PASSWORD;
  if (p) return p;
  if (!producao()) return "sorvete";
  if (modoDados() === "demo") return "demo";
  return null;
}

/**
 * O Claude só é usado quando há chave E o painel está protegido de verdade
 * (no computador, ou na hospedagem com ADMIN_PASSWORD e SESSION_SECRET próprios).
 * Assim, uma demonstração pública com senha "demo" nunca gasta os créditos da chave.
 */
export function claudeLiberado() {
  if (!claudeConfigurado()) return false;
  if (!producao()) return true;
  return !!process.env.ADMIN_PASSWORD && segredoReal();
}

/** Mostra a senha de teste na tela de login (só quando não há senha própria). */
export function dicaSenha(): string | null {
  if (process.env.ADMIN_PASSWORD) return null;
  return senhaPainel();
}
