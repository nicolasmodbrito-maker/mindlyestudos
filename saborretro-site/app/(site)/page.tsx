import { HeroSabores } from "@/components/site/hero/hero";
import { EfeitosDaPagina } from "@/components/site/efeitos";
import { NavFixa } from "@/components/site/nav";
import { Letreiro } from "@/components/site/letreiro";
import { SecaoCarrinho } from "@/components/site/carrinho";
import { ComoFunciona } from "@/components/site/como-funciona";
import { SecaoEventos } from "@/components/site/eventos";
import { SecaoPacotes } from "@/components/site/pacotes";
import { SecaoOrcamento } from "@/components/site/orcamento";
import { SecaoDuvidas } from "@/components/site/duvidas";
import { SecaoInstagram } from "@/components/site/instagram";
import { Rodape } from "@/components/site/rodape";
import { dadosPublicos } from "@/lib/publico";
import { REGRAS_PADRAO } from "@/lib/regras-padrao";
import { dicaSenha, modoDados } from "@/lib/server/ambiente";

// Os preços vêm das regras do painel: a página se atualiza sozinha quando os donos salvam.
export const revalidate = 300;

async function carregarRegras() {
  if (modoDados() === "demo") return REGRAS_PADRAO;
  try {
    const { lerRegras } = await import("@/lib/server/dados");
    return await lerRegras();
  } catch (err) {
    console.error("[site] não foi possível ler as regras:", err instanceof Error ? err.message : err);
    return REGRAS_PADRAO;
  }
}

export default async function Pagina() {
  const modo = modoDados();
  const publico = dadosPublicos(await carregarRegras());
  return (
    <>
      <EfeitosDaPagina />
      <NavFixa />
      <main>
        <HeroSabores />
        <Letreiro />
        <SecaoCarrinho />
        <ComoFunciona />
        <SecaoEventos inicial={publico} modo={modo} />
        <SecaoPacotes inicial={publico} modo={modo} />
        <SecaoOrcamento inicial={publico} modo={modo} senhaDemo={modo === "demo" ? dicaSenha() : null} />
        <SecaoDuvidas />
        <SecaoInstagram inicial={publico} modo={modo} />
      </main>
      <Rodape />
    </>
  );
}
