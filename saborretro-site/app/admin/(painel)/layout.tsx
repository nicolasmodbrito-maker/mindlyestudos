import { Casca } from "@/components/admin/casca";
import { ProvedorPainel } from "@/components/admin/provedor";
import type { Estado } from "@/lib/cliente/loja";
import { claudeLiberado, modoDados } from "@/lib/server/ambiente";
import { exigirLogin } from "@/lib/server/auth";

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  await exigirLogin();
  const modo = modoDados();
  const claude = claudeLiberado();

  let inicial: Estado | null = null;
  let erro: string | null = null;
  if (modo === "banco") {
    try {
      const { listarPedidos, lerRegras } = await import("@/lib/server/dados");
      const [pedidos, regras] = await Promise.all([listarPedidos(), lerRegras()]);
      inicial = { pedidos, regras };
    } catch (e) {
      erro = e instanceof Error ? e.message : String(e);
      console.error("[painel] banco indisponível:", erro);
    }
  }

  return (
    <ProvedorPainel modo={modo} inicial={inicial} claude={claude}>
      <Casca modo={modo} claude={claude}>
        {erro ? (
          <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 ring-1 ring-cacau/10">
            <p className="rotulo text-morango-escuro">Banco de dados</p>
            <h1 className="mt-2 text-2xl font-bold">Não consegui abrir os pedidos agora</h1>
            <p className="mt-3 text-cacau-2">
              O painel não conseguiu falar com o banco de dados. Confira a variável <code className="rounded bg-creme px-1.5 py-0.5">DATABASE_URL</code> na
              hospedagem e tente de novo em alguns instantes.
            </p>
            <pre className="mt-4 overflow-auto rounded-2xl bg-creme p-4 text-xs text-cacau-2">{erro}</pre>
          </div>
        ) : (
          children
        )}
      </Casca>
    </ProvedorPainel>
  );
}
