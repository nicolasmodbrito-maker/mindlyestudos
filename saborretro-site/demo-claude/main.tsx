/**
 * Versão de uma página só do site + painel, para abrir dentro do Claude (sem servidor).
 * Usa os mesmos componentes do app; as telas trocam pela âncora do endereço (#painel, #precos, #pedido-SR-…).
 * Gerada por `npm run demo:claude` (veja construir.mjs).
 */
import { useLayoutEffect, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { config as configurarZod } from "zod";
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
import { Casca } from "@/components/admin/casca";
import { ProvedorPainel } from "@/components/admin/provedor";
import { Inicio } from "@/components/admin/inicio";
import { DetalhePedido } from "@/components/admin/detalhe";
import { NovoPedidoPainel } from "@/components/admin/novo-pedido";
import { AssistentePrecos } from "@/components/admin/precos/assistente";
import { dadosPublicos } from "@/lib/publico";
import { REGRAS_PADRAO } from "@/lib/regras-padrao";
import { ancoraAtual, inscreverAncora, rotaDaAncora, type Rota } from "./rotas";

// A página roda sob uma política de segurança que não deixa gerar código em tempo de execução.
configurarZod({ jitless: true });

const publico = dadosPublicos(REGRAS_PADRAO);

function Site() {
  return (
    <>
      <EfeitosDaPagina />
      <NavFixa />
      <main>
        <HeroSabores />
        <Letreiro />
        <SecaoCarrinho />
        <ComoFunciona />
        <SecaoEventos inicial={publico} modo="demo" />
        <SecaoPacotes inicial={publico} modo="demo" />
        <SecaoOrcamento inicial={publico} modo="demo" senhaDemo={null} />
        <SecaoDuvidas />
        <SecaoInstagram inicial={publico} modo="demo" />
      </main>
      <Rodape />
      <SeloPrototipo />
    </>
  );
}

function Painel({ rota }: { rota: Exclude<Rota, { tela: "site" }> }) {
  return (
    <div className="min-h-dvh bg-[#f6efe4] text-cacau">
      <ProvedorPainel modo="demo" inicial={null} claude={false}>
        <Casca modo="demo" claude={false}>
          {rota.tela === "painel" && <Inicio />}
          {rota.tela === "precos" && <AssistentePrecos />}
          {rota.tela === "novo" && <NovoPedidoPainel />}
          {rota.tela === "pedido" && <DetalhePedido key={rota.id} id={rota.id} />}
        </Casca>
      </ProvedorPainel>
    </div>
  );
}

/** Deixa claro que esta é uma prévia, não o site oficial da loja. */
function SeloPrototipo() {
  return (
    <p className="pointer-events-none fixed bottom-3 left-3 z-[70] rounded-full bg-cacau/85 px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-creme shadow-lg backdrop-blur sm:left-1/2 sm:-translate-x-1/2">
      Protótipo<span className="hidden sm:inline"> para apresentação</span> · não é o site oficial
    </p>
  );
}

function App() {
  const ancora = useSyncExternalStore(inscreverAncora, ancoraAtual, () => "");
  const rota = rotaDaAncora(ancora);
  const chave = rota.tela === "pedido" ? `pedido:${rota.id}` : rota.tela;

  // Ao trocar de tela: painel começa do topo; no site, vai para a seção pedida (#orcamento, #pacotes…).
  useLayoutEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const alvo = chave === "site" && id ? document.getElementById(id) : null;
    if (alvo) alvo.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [chave]);

  return rota.tela === "site" ? <Site /> : <Painel rota={rota} />;
}

const raiz = document.getElementById("raiz");
if (raiz) createRoot(raiz).render(<App />);
