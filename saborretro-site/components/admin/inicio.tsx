"use client";

import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  ExternalLink,
  Inbox,
  MapPin,
  MessageCircleMore,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  TriangleExclamationPoint,
  Users,
  X,
} from "lucide-react";
import type { Estado } from "@/lib/cliente/loja";
import type { Pedido, StatusPedido } from "@/lib/tipos";
import { ORDEM_STATUS, STATUS } from "@/lib/pedidos";
import { dataCurta, dataHora, diasAte, haQuanto, hojeIso, normalizar, numero, plural, reaisCurto, soDigitos } from "@/lib/formatar";
import { tipoEvento } from "@/lib/site";
import { cn } from "@/lib/cn";
import { usePainel } from "./provedor";
import { AvatarEvento, Carregando, orcamentoDe, valorDoPedido } from "./comum";
import { Botao, BotaoLink, Cartao, EtiquetaStatus } from "./ui";

export function Inicio() {
  const { estado } = usePainel();
  if (!estado) return <Carregando linhas={5} />;
  return <Conteudo estado={estado} />;
}

type Filtro = "todos" | StatusPedido;
type Ordem = "chegada" | "evento";

function saudacao() {
  const h = new Date().getHours();
  return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export function quando(iso: string, hoje = hojeIso()) {
  const d = diasAte(iso, hoje);
  if (d === 0) return "hoje";
  if (d === 1) return "amanhã";
  if (d === -1) return "ontem";
  if (d < 0) return `há ${numero(-d)} dias`;
  return `em ${numero(d)} dias`;
}

function Conteudo({ estado }: { estado: Estado }) {
  const { modo, loja, avisar } = usePainel();
  const { pedidos, regras } = estado;
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("chegada");
  const buscaAdiada = useDeferredValue(busca);
  const hoje = hojeIso();

  const linhas = useMemo(
    () =>
      pedidos.map((p) => {
        const o = orcamentoDe(p, regras);
        return { p, o, v: valorDoPedido(p, o) };
      }),
    [pedidos, regras],
  );

  const contagem = useMemo(() => {
    const c = Object.fromEntries(ORDEM_STATUS.map((s) => [s, 0])) as Record<StatusPedido, number>;
    for (const p of pedidos) c[p.status]++;
    return c;
  }, [pedidos]);

  const kpi = useMemo(() => {
    const novos = linhas.filter((l) => l.p.status === "novo");
    const negociacao = linhas.filter((l) => l.p.status === "em_atendimento" || l.p.status === "proposta_enviada");
    const fechados = linhas.filter((l) => l.p.status === "fechado" || l.p.status === "realizado");
    const perdidos = linhas.filter((l) => l.p.status === "perdido").length;
    const proximos = linhas
      .filter((l) => l.p.status === "fechado" && diasAte(l.p.evento.data, hoje) >= 0)
      .sort((a, b) => a.p.evento.data.localeCompare(b.p.evento.data));
    const maisAntigo = novos.reduce<Pedido | null>((m, l) => (!m || l.p.criadoEm < m.criadoEm ? l.p : m), null);
    return {
      novos: novos.length,
      maisAntigo,
      negociacao: negociacao.length,
      valorNegociacao: negociacao.reduce((s, l) => s + l.v.valor, 0),
      fechados: fechados.length,
      valorFechado: fechados.reduce((s, l) => s + l.v.valor, 0),
      taxa: fechados.length + perdidos > 0 ? Math.round((fechados.length / (fechados.length + perdidos)) * 100) : null,
      proximos,
    };
  }, [linhas, hoje]);

  const visiveis = useMemo(() => {
    const q = normalizar(buscaAdiada);
    const qDig = soDigitos(buscaAdiada);
    let r = linhas.filter((l) => filtro === "todos" || l.p.status === filtro);
    if (q) {
      r = r.filter(({ p }) => {
        const alvo = normalizar([p.cliente.nome, p.evento.cidade, p.evento.local ?? "", p.id, tipoEvento(p.evento.tipo).nome].join(" "));
        return alvo.includes(q) || (qDig.length >= 3 && p.cliente.whatsapp.includes(qDig));
      });
    }
    if (ordem === "evento") {
      r = r.slice().sort((a, b) => {
        const da = diasAte(a.p.evento.data, hoje);
        const db = diasAte(b.p.evento.data, hoje);
        // futuros primeiro (do mais próximo), depois os que já passaram
        if (da >= 0 && db < 0) return -1;
        if (db >= 0 && da < 0) return 1;
        return da >= 0 ? da - db : db - da;
      });
    }
    return r;
  }, [linhas, filtro, buscaAdiada, ordem, hoje]);

  const exemplos = pedidos.filter((p) => p.origem === "exemplo").length;
  const [confirmando, setConfirmando] = useState(false);

  async function recomecar() {
    if (!confirmando) {
      setConfirmando(true);
      setTimeout(() => setConfirmando(false), 4000);
      return;
    }
    await loja.recomecar();
    setConfirmando(false);
    avisar("Demonstração reiniciada com os pedidos de exemplo.");
  }

  async function removerExemplos() {
    if (!confirmando) {
      setConfirmando(true);
      setTimeout(() => setConfirmando(false), 4000);
      return;
    }
    try {
      const n = await loja.removerExemplos();
      avisar(`${plural(n, "pedido de exemplo removido", "pedidos de exemplo removidos")}.`);
    } catch (e) {
      avisar(e instanceof Error ? e.message : "Não deu para remover agora.", "erro");
    }
    setConfirmando(false);
  }

  return (
    <div className="grid gap-6 sm:gap-8">
      {/* topo */}
      <div className="surgir flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cacau-3">{saudacao()}! 🍦</p>
          <h1 className="mt-1 text-[clamp(28px,3.4vw,40px)] leading-tight font-bold tracking-tight">
            {kpi.novos > 0 ? (
              <>
                {kpi.novos === 1 ? "1 pedido esperando" : `${kpi.novos} pedidos esperando`} <span className="text-morango-escuro">resposta</span>
              </>
            ) : (
              "Tudo respondido por aqui"
            )}
          </h1>
          <p className="mt-1.5 text-cacau-2">
            {kpi.novos > 0
              ? "Abra o pedido: o valor já está calculado e a mensagem está pronta para enviar."
              : "Quando chegar um orçamento pelo site, ele aparece aqui na hora."}
          </p>
        </div>
        <div className="flex gap-2">
          <BotaoLink href="/admin/pedidos/novo" variante="secundario">
            <Plus /> Novo pedido
          </BotaoLink>
          {kpi.novos > 0 && (
            <Botao variante="primario" onClick={() => setFiltro("novo")}>
              <Sparkles /> Responder agora
            </Botao>
          )}
        </div>
      </div>

      {/* avisos */}
      {modo === "demo" && (
        <div className="surgir flex flex-col gap-3 rounded-3xl bg-[#fff6e3] px-5 py-4 ring-1 ring-[#f1d9a6] sm:flex-row sm:items-center">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#ffe3a6] text-[#8a5300]">
            <Sparkles className="size-5" />
          </span>
          <p className="flex-1 text-sm leading-relaxed text-[#6b4300]">
            <strong className="font-semibold">Modo demonstração.</strong> Os pedidos abaixo são fictícios e tudo fica salvo só neste navegador. Faça um pedido
            pelo site e veja ele chegar aqui, com valor e mensagem prontos.
          </p>
          <div className="flex shrink-0 gap-2">
            <BotaoLink href="/#orcamento" target="_blank" variante="secundario" tamanho="sm">
              <ExternalLink /> Fazer um pedido
            </BotaoLink>
            <Botao variante={confirmando ? "perigo" : "fantasma"} tamanho="sm" onClick={recomecar}>
              <RotateCcw /> {confirmando ? "Confirmar" : "Recomeçar"}
            </Botao>
          </div>
        </div>
      )}
      {modo === "banco" && exemplos > 0 && (
        <div className="surgir flex flex-col gap-3 rounded-3xl bg-white px-5 py-4 ring-1 ring-cacau/8 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-cacau-2">
            <strong className="font-semibold text-cacau">{plural(exemplos, "pedido de exemplo", "pedidos de exemplo")}</strong> para vocês testarem o painel.
            Quando quiserem começar de verdade, é só remover.
          </p>
          <Botao variante={confirmando ? "perigo" : "secundario"} tamanho="sm" onClick={removerExemplos}>
            <X /> {confirmando ? "Confirmar remoção" : "Remover pedidos de exemplo"}
          </Botao>
        </div>
      )}
      {!regras.configurado && (
        <Link href="/admin/precos" className="surgir group flex items-center gap-3 rounded-3xl bg-cacau px-5 py-4 text-creme transition hover:bg-cacau/95">
          <TriangleExclamationPoint className="size-5 shrink-0 text-maracuja" />
          <p className="flex-1 text-sm">
            <strong className="font-semibold">A IA está usando preços de exemplo.</strong>{" "}
            <span className="text-creme/75">Configure os valores de vocês antes de responder clientes de verdade.</span>
          </p>
          <ArrowRight className="size-4 shrink-0 transition group-hover:translate-x-0.5" />
        </Link>
      )}

      {/* números */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Numero
          rotulo="Esperando resposta"
          valor={String(kpi.novos)}
          detalhe={kpi.maisAntigo ? `o mais antigo chegou ${haQuanto(kpi.maisAntigo.criadoEm)}` : "nenhum na fila 🎉"}
          destaque={kpi.novos > 0}
          icone={<Inbox />}
          onClick={() => setFiltro("novo")}
        />
        <Numero
          rotulo="Em negociação"
          valor={String(kpi.negociacao)}
          detalhe={kpi.negociacao ? `${reaisCurto(kpi.valorNegociacao)} em propostas` : "nenhuma proposta aberta"}
          icone={<MessageCircleMore />}
          onClick={() => setFiltro("proposta_enviada")}
        />
        <Numero
          rotulo="Eventos fechados"
          valor={String(kpi.fechados)}
          detalhe={kpi.fechados ? `${reaisCurto(kpi.valorFechado)}${kpi.taxa != null ? ` · ${kpi.taxa}% de fechamento` : ""}` : "o primeiro vem aí"}
          icone={<CircleCheck />}
          onClick={() => setFiltro("fechado")}
        />
        <Numero
          rotulo="Próximo evento"
          valor={kpi.proximos[0] ? dataCurta(kpi.proximos[0].p.evento.data, false) : "—"}
          detalhe={
            kpi.proximos[0] ? `${kpi.proximos[0].p.cliente.nome.split(" ")[0]} · ${quando(kpi.proximos[0].p.evento.data, hoje)}` : "nenhum confirmado ainda"
          }
          icone={<CalendarDays />}
          pequeno
          href={kpi.proximos[0] ? `/admin/pedidos/${kpi.proximos[0].p.id}` : undefined}
        />
      </div>

      <div className="grid items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* lista */}
        <Cartao className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-cacau/8 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <h2 className="text-lg font-bold">Pedidos</h2>
              <div className="flex flex-1 gap-2 sm:justify-end">
                <label className="relative flex-1 sm:max-w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cacau-3" />
                  <input
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar nome, cidade, telefone…"
                    aria-label="Buscar pedidos"
                    className="h-10 w-full rounded-xl bg-creme/70 pr-3 pl-10 text-sm ring-1 ring-cacau/10 outline-none placeholder:text-cacau-3/70 focus:bg-white focus:ring-2 focus:ring-cacau/40"
                  />
                </label>
                <select
                  value={ordem}
                  onChange={(e) => setOrdem(e.target.value as Ordem)}
                  aria-label="Ordenar"
                  className="h-10 rounded-xl bg-creme/70 px-3 text-sm font-semibold text-cacau-2 ring-1 ring-cacau/10 outline-none focus:ring-2 focus:ring-cacau/40"
                >
                  <option value="chegada">Mais recentes</option>
                  <option value="evento">Data do evento</option>
                </select>
              </div>
            </div>
            <div
              className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
              role="tablist"
              aria-label="Filtrar por status"
            >
              <Chip ativo={filtro === "todos"} onClick={() => setFiltro("todos")} rotulo="Todos" n={pedidos.length} />
              {ORDEM_STATUS.map((s) => (
                <Chip key={s} ativo={filtro === s} onClick={() => setFiltro(s)} rotulo={STATUS[s].nome} n={contagem[s]} cor={STATUS[s].cor} />
              ))}
            </div>
          </div>

          {visiveis.length === 0 ? (
            <Vazio temPedidos={pedidos.length > 0} limpar={() => (setFiltro("todos"), setBusca(""))} />
          ) : (
            <ul className="divide-y divide-cacau/6">
              {visiveis.map(({ p, o, v }) => (
                <LinhaPedido
                  key={p.id}
                  p={p}
                  valor={v.valor}
                  origemValor={v.origem}
                  alertas={o.alertas.filter((a) => a.nivel === "atencao").length}
                  hoje={hoje}
                />
              ))}
            </ul>
          )}
        </Cartao>

        {/* lateral (embaixo da lista em telas menores) */}
        <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-1">
          <Cartao className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Agenda confirmada</h2>
              <CalendarDays className="size-4 text-cacau-3" />
            </div>
            {kpi.proximos.length === 0 ? (
              <p className="mt-3 text-sm text-cacau-3">Os eventos fechados aparecem aqui, em ordem de data.</p>
            ) : (
              <ul className="mt-4 grid gap-2">
                {kpi.proximos.slice(0, 5).map(({ p }) => {
                  const d = new Date(p.evento.data + "T12:00:00");
                  return (
                    <li key={p.id}>
                      <Link href={`/admin/pedidos/${p.id}`} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-creme">
                        <span className="grid w-12 shrink-0 place-items-center rounded-xl bg-creme py-1.5 leading-none">
                          <span className="font-display text-xl">{d.getDate()}</span>
                          <span className="rotulo mt-0.5 text-[9px] text-cacau-3">{dataCurta(p.evento.data, false).split(" ")[2]}</span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{p.cliente.nome}</span>
                          <span className="block truncate text-xs text-cacau-3">
                            {tipoEvento(p.evento.tipo).curto} · {numero(p.evento.convidados)} pessoas · {quando(p.evento.data, hoje)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Cartao>

          <Cartao className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">A lei da IA</h2>
              <Scale className="size-4 text-cacau-3" />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-cacau-2">
              Todo valor que a IA sugere sai das regras de preço de vocês. Ela não inventa desconto nem muda preço por conta própria.
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-2xl bg-creme/70 p-3">
                <dt className="text-xs text-cacau-3">A partir de</dt>
                <dd className="mt-0.5 font-bold">{reaisCurto(Math.max(regras.valorMinimo, regras.faixas[0]?.valor ?? 0))}</dd>
              </div>
              <div className="rounded-2xl bg-creme/70 p-3">
                <dt className="text-xs text-cacau-3">Sinal</dt>
                <dd className="mt-0.5 font-bold">{regras.sinalPercentual}%</dd>
              </div>
              <div className="rounded-2xl bg-creme/70 p-3">
                <dt className="text-xs text-cacau-3">Pacotes</dt>
                <dd className="mt-0.5 font-bold">{regras.pacotes.length}</dd>
              </div>
              <div className="rounded-2xl bg-creme/70 p-3">
                <dt className="text-xs text-cacau-3">Versão</dt>
                <dd className="mt-0.5 font-bold">{regras.configurado ? `v${regras.versao}` : "exemplo"}</dd>
              </div>
            </dl>
            <Link href="/admin/precos" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-morango-escuro hover:underline">
              Ver e editar as regras <ArrowRight className="size-3.5" />
            </Link>
          </Cartao>
        </div>
      </div>

      <ChamadaPrecos configurado={regras.configurado} versao={regras.versao} atualizadoEm={regras.atualizadoEm} />
    </div>
  );
}

function Numero({
  rotulo,
  valor,
  detalhe,
  icone,
  destaque,
  pequeno,
  onClick,
  href,
}: {
  rotulo: string;
  valor: string;
  detalhe: string;
  icone: React.ReactNode;
  destaque?: boolean;
  pequeno?: boolean;
  onClick?: () => void;
  href?: string;
}) {
  const corpo = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className={cn("text-[13px] font-semibold", destaque ? "text-white/85" : "text-cacau-3")}>{rotulo}</span>
        <span className={cn("[&_svg]:size-4", destaque ? "text-white/85" : "text-cacau-3")}>{icone}</span>
      </span>
      <span className={cn("mt-2 block font-display leading-none tracking-wide", pequeno ? "text-[30px] capitalize" : "text-[42px]")}>{valor}</span>
      <span className={cn("mt-2 block text-xs leading-snug sm:truncate", destaque ? "text-white/85" : "text-cacau-3")}>{detalhe}</span>
    </>
  );
  const classe = cn(
    "surgir block rounded-3xl p-4 text-left ring-1 transition sm:p-5",
    destaque
      ? "bg-[linear-gradient(140deg,#ff3d7f,#e9687f_45%,#a3243f)] text-white ring-black/5 shadow-[0_18px_40px_-18px_rgb(255_61_127/0.9)] hover:brightness-105"
      : "bg-white ring-cacau/8 hover:ring-cacau/20",
  );
  if (href)
    return (
      <Link href={href} className={classe}>
        {corpo}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className={classe}>
      {corpo}
    </button>
  );
}

function Chip({ ativo, onClick, rotulo, n, cor }: { ativo: boolean; onClick: () => void; rotulo: string; n: number; cor?: string }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={ativo}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold transition",
        ativo ? "bg-cacau text-creme" : "bg-creme/70 text-cacau-2 hover:bg-creme hover:text-cacau",
      )}
    >
      {cor && <span className="size-2 rounded-full" style={{ background: ativo ? "#fff" : cor }} />}
      {rotulo}
      <span className={cn("tabular-nums", ativo ? "text-creme/70" : "text-cacau-3")}>{n}</span>
    </button>
  );
}

function LinhaPedido({
  p,
  valor,
  origemValor,
  alertas,
  hoje,
}: {
  p: Pedido;
  valor: number;
  origemValor: "fechado" | "proposta" | "estimado";
  alertas: number;
  hoje: string;
}) {
  const t = tipoEvento(p.evento.tipo);
  const dias = diasAte(p.evento.data, hoje);
  const anoDiferente = p.evento.data.slice(0, 4) !== hoje.slice(0, 4);
  const rotuloValor =
    origemValor === "fechado" ? "valor fechado" : origemValor === "proposta" ? (p.status === "novo" ? "resposta pronta" : "proposta") : "cálculo da IA";
  return (
    <li>
      <Link
        href={`/admin/pedidos/${p.id}`}
        className={cn("group flex items-center gap-3 px-4 py-3.5 transition hover:bg-creme/60 sm:gap-4 sm:px-5", p.status === "novo" && "bg-[#fff7f9]")}
      >
        <span className="relative">
          <AvatarEvento tipo={p.evento.tipo} />
          {p.status === "novo" && <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-neon ring-2 ring-white" aria-label="novo" />}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-semibold">{p.cliente.nome}</span>
            {p.origem === "exemplo" && (
              <span className="hidden rounded-md bg-cacau/6 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-cacau-3 uppercase sm:inline">exemplo</span>
            )}
            {alertas > 0 && <TriangleExclamationPoint className="size-3.5 shrink-0 text-[#c27803]" aria-label="tem alertas" />}
          </span>
          <span className="mt-0.5 flex items-center gap-x-3 overflow-hidden text-[13px] whitespace-nowrap text-cacau-3">
            <span className="font-medium text-cacau-2">{t.curto}</span>
            <span className="inline-flex items-center gap-1">
              <Users className="size-3.5" />
              {numero(p.evento.convidados)}
            </span>
            <span className="hidden min-w-0 items-center gap-1 sm:inline-flex">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">{p.evento.cidade}</span>
            </span>
            <span className="capitalize sm:hidden">{dataCurta(p.evento.data, false)}</span>
          </span>
        </span>

        <span className="hidden w-36 shrink-0 sm:block">
          <span className="block text-sm font-semibold capitalize">{dataCurta(p.evento.data, anoDiferente)}</span>
          <span className={cn("block text-xs", dias < 0 ? "text-cacau-3" : dias <= 14 ? "font-semibold text-[#c27803]" : "text-cacau-3")}>
            {quando(p.evento.data, hoje)}
          </span>
        </span>

        <span className="w-28 shrink-0 text-right sm:w-32">
          <span className="block font-bold tabular-nums">{reaisCurto(valor)}</span>
          <span className={cn("block text-[11px]", origemValor === "proposta" && p.status === "novo" ? "font-semibold text-morango-escuro" : "text-cacau-3")}>
            {origemValor === "proposta" && p.status === "novo" && <Sparkles className="mr-0.5 inline size-3" />}
            {rotuloValor}
          </span>
        </span>

        <span className="hidden w-36 shrink-0 justify-end md:flex">
          <EtiquetaStatus status={p.status} />
        </span>
        <span className="hidden text-xs text-cacau-3 lg:block lg:w-16 lg:text-right" title={dataHora(p.criadoEm)}>
          {haQuanto(p.criadoEm)}
        </span>
        <ChevronRight className="size-4 shrink-0 text-cacau-3 transition group-hover:translate-x-0.5 group-hover:text-cacau" />
      </Link>
    </li>
  );
}

function Vazio({ temPedidos, limpar }: { temPedidos: boolean; limpar: () => void }) {
  return (
    <div className="grid place-items-center px-6 py-16 text-center">
      <div className="relative h-28 w-16">
        <Image src="/img/cone-baunilha-p.webp" alt="" fill sizes="64px" className="object-contain opacity-90" />
      </div>
      {temPedidos ? (
        <>
          <p className="mt-4 font-semibold">Nenhum pedido com esse filtro.</p>
          <Botao variante="fantasma" tamanho="sm" className="mt-2" onClick={limpar}>
            Limpar filtros
          </Botao>
        </>
      ) : (
        <>
          <p className="mt-4 font-semibold">Nenhum pedido ainda.</p>
          <p className="mt-1 max-w-sm text-sm text-cacau-3">Quando alguém pedir orçamento pelo site, ele aparece aqui na hora, com a resposta pronta.</p>
          <BotaoLink href="/#orcamento" target="_blank" variante="secundario" tamanho="sm" className="mt-4">
            <ExternalLink /> Abrir o formulário do site
          </BotaoLink>
        </>
      )}
    </div>
  );
}

/** O botão de destaque no fim do painel: leva ao formulário guiado de preços. */
function ChamadaPrecos({ configurado, versao, atualizadoEm }: { configurado: boolean; versao: number; atualizadoEm: string | null }) {
  return (
    <section
      aria-labelledby="titulo-precos"
      className="relative isolate overflow-hidden rounded-[32px] bg-[linear-gradient(120deg,#7a1730_0%,#e9687f_38%,#f6a93b_72%,#ffd98a_100%)] p-6 text-white shadow-[0_30px_80px_-40px_rgb(163_36_63/0.9)] sm:p-10"
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_90%_at_90%_10%,rgb(255_255_255/0.28),transparent_60%),radial-gradient(60%_80%_at_0%_100%,rgb(46_15_58/0.55),transparent_70%)]" />
      <div className="pointer-events-none absolute -right-6 -bottom-10 hidden h-[115%] w-[38%] md:block" aria-hidden>
        {[
          ["morango", "left-[6%] h-[78%] -rotate-12"],
          ["uva", "left-[34%] h-[92%] rotate-3"],
          ["maracuja", "left-[62%] h-[80%] rotate-12"],
        ].map(([s, c]) => (
          <div key={s} className={`absolute bottom-0 aspect-[447/1404] ${c}`}>
            <Image src={`/img/cone-${s}-p.webp`} alt="" fill sizes="140px" className="object-contain drop-shadow-[0_24px_30px_rgb(46_15_58/0.45)]" />
          </div>
        ))}
      </div>

      <div className="relative max-w-2xl md:max-w-[58%]">
        <p className="rotulo inline-flex items-center gap-2 rounded-full bg-white/18 px-3 py-1.5 text-[10px] ring-1 ring-white/30 backdrop-blur">
          <Scale className="size-3.5" /> Regra de ouro da IA
        </p>
        <h2 id="titulo-precos" className="mt-4 font-display text-[clamp(38px,5vw,68px)] leading-[0.92] uppercase drop-shadow-[0_2px_20px_rgb(122_23_48/0.35)]">
          Configure o preço
          <br />
          dos clientes
        </h2>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/90 sm:text-base">
          Faixas de convidados, tipo de festa, pacotes, deslocamento, horas extras, sinal e o jeito de falar. O que vocês responderem vira a lei da IA: ela
          calcula e escreve sempre dentro dessas regras. Dá para mudar quando quiserem.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/admin/precos"
            className="botao-liquido inline-flex h-14 items-center justify-center gap-2.5 rounded-full px-7 text-[15px] font-bold text-white shadow-[0_18px_40px_-12px_rgb(46_15_58/0.7)]"
          >
            Configure o preço dos clientes <ArrowRight className="size-4" />
          </Link>
          <span className="inline-flex items-center gap-2 text-sm font-medium text-white/90">
            {configurado ? (
              <>
                <CircleCheck className="size-4" /> Regras ativas · versão {versao}
                {atualizadoEm ? ` · salvas em ${dataHora(atualizadoEm)}` : ""}
              </>
            ) : (
              <>
                <TriangleExclamationPoint className="size-4" /> Ainda com valores de exemplo
              </>
            )}
          </span>
        </div>
      </div>
    </section>
  );
}
