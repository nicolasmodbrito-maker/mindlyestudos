"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CircleCheck,
  LoaderCircle,
  MessageCircleHeart,
  Package,
  PartyPopper,
  Pencil,
  RotateCcw,
  Scale,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import type { Regras } from "@/lib/tipos";
import { validarRegras } from "@/lib/validar-regras";
import { dataHora, NOMES_MESES, numero, reais, reaisCurto } from "@/lib/formatar";
import { TIPOS_EVENTO } from "@/lib/site";
import { cn } from "@/lib/cn";
import { usePainel } from "../provedor";
import { Carregando } from "../comum";
import { Botao, BotaoLink, Cartao } from "../ui";
import { PassoCobranca, PassoConvidados, PassoDeslocamento, PassoEventos, PassoPacotes, PassoTom } from "./passos";
import { Simulador } from "./simulador";

const PASSOS = [
  { titulo: "Convidados e preços", icone: Users },
  { titulo: "Tipo de festa", icone: PartyPopper },
  { titulo: "Pacotes", icone: Package },
  { titulo: "Tempo e deslocamento", icone: Truck },
  { titulo: "Regras de cobrança", icone: Banknote },
  { titulo: "Tom de voz", icone: MessageCircleHeart },
  { titulo: "Revisar e ativar", icone: CircleCheck },
] as const;

export function AssistentePrecos() {
  const { estado } = usePainel();
  if (!estado) return <Carregando linhas={3} />;
  return <Assistente salvas={estado.regras} />;
}

/** Limpa o rascunho antes de salvar: ordena faixas, tira espaços e linhas vazias. */
function limpar(r: Regras): Regras {
  return {
    ...r,
    faixas: r.faixas.slice().sort((a, b) => a.ate - b.ate),
    pacotes: r.pacotes.map((p) => ({ ...p, nome: p.nome.trim(), descricao: p.descricao.trim(), inclui: p.inclui.map((i) => i.trim()).filter(Boolean) })),
    cidadeBase: r.cidadeBase.trim(),
    cidadesSemTaxa: r.cidadesSemTaxa.map((c) => c.trim()).filter(Boolean),
    taxasCidades: r.taxasCidades.map((t) => ({ ...t, cidade: t.cidade.trim() })).filter((t) => t.cidade),
    formasPagamento: r.formasPagamento.trim(),
    infoParaCliente: r.infoParaCliente.trim(),
    instrucoesIA: r.instrucoesIA.trim(),
    assinatura: r.assinatura.trim(),
    chamadaFinal: r.chamadaFinal.trim(),
  };
}

/** Problemas que impedem salvar, com o passo onde corrigir. */
function problemas(r: Regras): { passo: number; texto: string }[] {
  const lista: { passo: number; texto: string }[] = [];
  if (!r.faixas.length) lista.push({ passo: 0, texto: "Cadastre pelo menos uma faixa de convidados." });
  if (new Set(r.faixas.map((f) => f.ate)).size !== r.faixas.length) lista.push({ passo: 0, texto: "Há faixas de convidados com o mesmo limite." });
  if (r.faixas.some((f) => f.ate < 1 || f.valor <= 0)) lista.push({ passo: 0, texto: "Toda faixa precisa de quantidade e valor maiores que zero." });
  if (r.pacotes.some((p) => !p.nome.trim())) lista.push({ passo: 2, texto: "Dê um nome para todos os pacotes." });
  if (!r.cidadeBase.trim()) lista.push({ passo: 3, texto: "Informe a cidade de vocês." });
  if (r.taxasCidades.some((t) => !t.cidade.trim() && t.valor > 0)) lista.push({ passo: 3, texto: "Uma taxa de deslocamento está sem o nome da cidade." });
  if (!r.formasPagamento.trim()) lista.push({ passo: 4, texto: "Conte as formas de pagamento." });
  return lista;
}

function Assistente({ salvas }: { salvas: Regras }) {
  const { loja, avisar, modo } = usePainel();
  const [base, setBase] = useState(salvas);
  const [r, setR] = useState<Regras>(() => structuredClone(salvas));
  const [passo, setPasso] = useState(0);
  const [vistos, setVistos] = useState<Set<number>>(() => new Set([0]));
  const [salvando, setSalvando] = useState(false);
  const [ativada, setAtivada] = useState<number | null>(null);
  const sujo = useMemo(() => JSON.stringify(r) !== JSON.stringify(base), [r, base]);
  const erros = useMemo(() => problemas(r), [r]);
  const set = (p: Partial<Regras>) => {
    setAtivada(null);
    setR((x) => ({ ...x, ...p }));
  };

  // Avisa antes de sair da página com alterações não salvas.
  useEffect(() => {
    if (!sujo) return;
    const f = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [sujo]);

  function irPara(i: number) {
    setPasso(i);
    setVistos((v) => new Set(v).add(i));
    document.getElementById("topo-assistente")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function salvar() {
    if (erros.length) {
      irPara(erros[0].passo);
      avisar(erros[0].texto, "erro");
      return;
    }
    const limpo = limpar(r);
    const v = validarRegras(limpo);
    if (!v.ok) {
      avisar(v.erro, "erro");
      return;
    }
    setSalvando(true);
    try {
      const nova = await loja.salvarRegras(v.regras);
      setBase(nova);
      setR(structuredClone(nova));
      setAtivada(nova.versao);
      irPara(PASSOS.length - 1);
      avisar(`Regras salvas! A IA já está usando a versão ${nova.versao}.`);
    } catch (e) {
      avisar(e instanceof Error ? e.message : "Não consegui salvar as regras.", "erro");
    }
    setSalvando(false);
  }

  const ultimo = passo === PASSOS.length - 1;
  const props = { r, set };

  return (
    <div className="grid gap-6" id="topo-assistente" style={{ scrollMarginTop: 96 }}>
      {/* topo */}
      <div className="surgir">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-cacau-2 hover:text-cacau">
          <ArrowLeft className="size-4" /> Pedidos
        </Link>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="rotulo inline-flex items-center gap-2 text-[10px] text-morango-escuro">
              <Scale className="size-3.5" /> A lei da IA
            </p>
            <h1 className="mt-2 font-display text-[clamp(34px,4.6vw,58px)] leading-[0.95] uppercase">Configure o preço dos clientes</h1>
            <p className="mt-3 leading-relaxed text-cacau-2">
              Responda com calma. O que vocês definirem aqui vira a regra de ouro da IA: todo orçamento e toda mensagem seguem exatamente estes valores. Dá para
              voltar e mudar quando quiserem.
            </p>
          </div>
          <span
            className={cn(
              "inline-flex w-fit shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold",
              base.configurado ? "bg-[#ddf5e7] text-[#1d7a4b]" : "bg-[#fff0cf] text-[#8a5300]",
            )}
          >
            {base.configurado ? <CircleCheck className="size-4" /> : <Sparkles className="size-4" />}
            {base.configurado ? `Versão ${base.versao} ativa${base.atualizadoEm ? ` · ${dataHora(base.atualizadoEm)}` : ""}` : "Ainda com valores de exemplo"}
          </span>
        </div>
      </div>

      {/* passos */}
      <nav aria-label="Passos" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <ol className="flex min-w-max gap-1.5 rounded-3xl bg-white p-1.5 ring-1 ring-cacau/8 sm:min-w-0">
          {PASSOS.map((p, i) => {
            const atual = i === passo;
            const feito = vistos.has(i) && !atual;
            const comErro = erros.some((e) => e.passo === i);
            return (
              <li key={p.titulo} className="sm:flex-1">
                <button
                  type="button"
                  onClick={() => irPara(i)}
                  aria-current={atual ? "step" : undefined}
                  className={cn(
                    "flex h-12 w-full items-center gap-2.5 rounded-2xl px-3 text-left text-[13px] font-semibold transition",
                    atual ? "bg-cacau text-creme" : "text-cacau-2 hover:bg-creme",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-full text-xs",
                      atual ? "bg-white/15" : comErro ? "bg-[#ffe1ea] text-morango-escuro" : feito ? "bg-[#ddf5e7] text-[#1d7a4b]" : "bg-creme text-cacau-3",
                    )}
                  >
                    {feito && !comErro ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <span className="leading-tight">{p.titulo}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          <Cartao key={passo} className="surgir p-5 sm:p-8">
            {passo === 0 && <PassoConvidados {...props} />}
            {passo === 1 && <PassoEventos {...props} />}
            {passo === 2 && <PassoPacotes {...props} />}
            {passo === 3 && <PassoDeslocamento {...props} />}
            {passo === 4 && <PassoCobranca {...props} />}
            {passo === 5 && <PassoTom {...props} />}
            {passo === 6 && <Revisao r={r} irPara={irPara} ativada={ativada} sujo={sujo} erros={erros} salvar={salvar} salvando={salvando} modo={modo} />}
          </Cartao>
          {/* barra de navegação */}
          <div className="sticky bottom-3 z-30 mt-4">
            <div className="flex items-center gap-2 rounded-3xl bg-white/90 p-2 pl-4 shadow-[0_20px_50px_-20px_rgb(42_26_18/0.45)] ring-1 ring-cacau/10 backdrop-blur-xl">
              <span className="hidden flex-1 items-center gap-2 text-sm font-medium sm:flex">
                {sujo ? (
                  <>
                    <span className="size-2 rounded-full bg-maracuja" /> Alterações não salvas
                    <button
                      type="button"
                      onClick={() => (setR(structuredClone(base)), avisar("Alterações descartadas.", "info"))}
                      className="ml-1 inline-flex items-center gap-1 text-xs font-semibold text-cacau-3 hover:text-cacau"
                    >
                      <RotateCcw className="size-3" /> Descartar
                    </button>
                  </>
                ) : (
                  <>
                    <span className="size-2 rounded-full bg-[#1d9a5b]" /> Tudo salvo
                  </>
                )}
              </span>
              <span className="flex-1 text-xs font-semibold text-cacau-3 sm:hidden">
                {passo + 1}/{PASSOS.length} {sujo && "· não salvo"}
              </span>
              <Botao variante="fantasma" onClick={() => irPara(Math.max(0, passo - 1))} disabled={passo === 0}>
                <ArrowLeft /> <span className="hidden sm:inline">Voltar</span>
              </Botao>
              {sujo && !ultimo && (
                <Botao variante="secundario" onClick={salvar} disabled={salvando}>
                  {salvando ? <LoaderCircle className="animate-spin" /> : <Check />} Salvar
                </Botao>
              )}
              {ultimo ? (
                <Botao variante="neon" onClick={salvar} disabled={salvando || !sujo}>
                  {salvando ? <LoaderCircle className="animate-spin" /> : <Sparkles />} {sujo ? "Salvar e ativar" : "Tudo ativo"}
                </Botao>
              ) : (
                <Botao variante="primario" onClick={() => irPara(passo + 1)}>
                  Próximo <ArrowRight />
                </Botao>
              )}
            </div>
          </div>
        </div>
        <div className="lg:sticky lg:top-24">
          <Simulador regras={r} salvas={base} sujo={sujo} />
        </div>
      </div>
    </div>
  );
}

function Bloco({ titulo, passo, irPara, children }: { titulo: string; passo: number; irPara: (i: number) => void; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-creme/60 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">{titulo}</p>
        <button
          type="button"
          onClick={() => irPara(passo)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-morango-escuro hover:underline"
        >
          <Pencil className="size-3" /> Editar
        </button>
      </div>
      <div className="mt-2.5 text-sm leading-relaxed text-cacau-2">{children}</div>
    </div>
  );
}

function Revisao({
  r,
  irPara,
  ativada,
  sujo,
  erros,
  salvar,
  salvando,
  modo,
}: {
  r: Regras;
  irPara: (i: number) => void;
  ativada: number | null;
  sujo: boolean;
  erros: { passo: number; texto: string }[];
  salvar: () => void;
  salvando: boolean;
  modo: string;
}) {
  const faixas = r.faixas.slice().sort((a, b) => a.ate - b.ate);
  const atendidos = TIPOS_EVENTO.filter((t) => r.eventosAtendidos[t.id] !== false);
  const naoAtendidos = TIPOS_EVENTO.filter((t) => r.eventosAtendidos[t.id] === false);
  const padrao = r.pacotes.find((p) => p.id === r.pacotePadrao);
  const pct = (v: number) => (v > 0 ? `+${v}%` : v < 0 ? `−${Math.abs(v)}%` : "0%");

  return (
    <div className="grid gap-6">
      {ativada != null && !sujo ? (
        <div className="surgir rounded-3xl bg-[linear-gradient(120deg,#1d7a4b,#2f9e66)] p-6 text-white">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-white/85">
            <CircleCheck className="size-4" /> Versão {ativada} ativa
          </p>
          <p className="mt-2 text-2xl font-bold">Pronto! A IA já está seguindo estas regras.</p>
          <p className="mt-2 max-w-xl text-white/85">
            Os próximos orçamentos saem com estes valores, e os pedidos ainda em aberto são recalculados quando vocês abrirem cada um.
            {modo === "banco" ? " Os preços “a partir de” do site também foram atualizados." : ""}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <BotaoLink href="/admin" variante="secundario">
              Ver os pedidos <ArrowRight />
            </BotaoLink>
            <BotaoLink href="/#pacotes" target="_blank" variante="fantasma" className="text-white hover:bg-white/10 hover:text-white">
              Ver no site
            </BotaoLink>
          </div>
        </div>
      ) : (
        <div>
          <h2 className="text-[clamp(22px,2.4vw,28px)] leading-tight font-bold tracking-tight">Tudo certo? Revise e ative.</h2>
          <p className="mt-1.5 leading-relaxed text-cacau-2">É isto que a IA vai seguir em todos os orçamentos. Confira e clique em “Salvar e ativar”.</p>
        </div>
      )}

      {erros.length > 0 && (
        <ul className="grid gap-2">
          {erros.map((e) => (
            <li key={e.texto}>
              <button
                type="button"
                onClick={() => irPara(e.passo)}
                className="w-full rounded-2xl bg-[#ffe1ea] px-4 py-3 text-left text-sm font-medium text-morango-escuro"
              >
                {e.texto} <span className="underline">Corrigir</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Bloco titulo="Convidados e preços" passo={0} irPara={irPara}>
          <ul className="grid gap-0.5">
            {faixas.map((f, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span>até {numero(f.ate)} convidados</span>
                <strong className="font-semibold text-cacau tabular-nums">{reaisCurto(f.valor)}</strong>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs">
            Acima: +{reais(r.valorPorPessoaExtra)}/pessoa · mínimo {reaisCurto(r.valorMinimo)}
            {r.arredondarPara ? ` · arredonda para ${reaisCurto(r.arredondarPara)}` : ""}
          </p>
        </Bloco>
        <Bloco titulo="Tipo de festa" passo={1} irPara={irPara}>
          <p>{atendidos.map((t) => `${t.curto} ${pct(r.ajustesEvento[t.id] ?? 0)}`).join(" · ")}</p>
          {naoAtendidos.length > 0 && <p className="mt-1 text-xs">Não atendem: {naoAtendidos.map((t) => t.curto).join(", ")}</p>}
        </Bloco>
        <Bloco titulo="Pacotes" passo={2} irPara={irPara}>
          <p>{r.pacotes.map((p) => `${p.nome || "Sem nome"} ${pct(p.ajuste)}`).join(" · ")}</p>
          <p className="mt-1 text-xs">
            Padrão: {padrao?.nome || "—"} · preços no site: {r.mostrarPrecosNoSite ? "sim" : "não"}
          </p>
        </Bloco>
        <Bloco titulo="Tempo e deslocamento" passo={3} irPara={irPara}>
          <p>
            {r.horasIncluidas} horas incluídas · hora extra {reaisCurto(r.valorHoraExtra)}
          </p>
          <p className="mt-1 text-xs">
            Sem taxa: {[r.cidadeBase, ...r.cidadesSemTaxa.filter((c) => c !== r.cidadeBase)].filter(Boolean).join(", ")}
            {r.taxasCidades.length ? ` · ${r.taxasCidades.map((t) => `${t.cidade} ${reaisCurto(t.valor)}`).join(", ")}` : ""} · outras{" "}
            {reaisCurto(r.taxaDeslocamentoPadrao)}
          </p>
        </Bloco>
        <Bloco titulo="Regras de cobrança" passo={4} irPara={irPara}>
          <p>
            Fim de semana {pct(r.acrescimoFimDeSemana)} · seg a qui {r.descontoDiaDeSemana ? `−${r.descontoDiaDeSemana}%` : "sem desconto"}
            {r.mesesAltaTemporada.length
              ? ` · ${r.mesesAltaTemporada.map((m) => NOMES_MESES[m - 1].slice(0, 3)).join(", ")} ${pct(r.acrescimoAltaTemporada)}`
              : ""}
          </p>
          <p className="mt-1 text-xs">
            Sinal {r.sinalPercentual}% · proposta vale {r.validadePropostaDias} dias · antecedência {r.antecedenciaMinimaDias} dias · até{" "}
            {numero(r.maxConvidados)} convidados
          </p>
        </Bloco>
        <Bloco titulo="Tom de voz" passo={5} irPara={irPara}>
          <p className="capitalize">
            {r.tom === "descontraido" ? "descontraído" : r.tom} · mensagem {r.tamanhoMensagem === "media" ? "média" : r.tamanhoMensagem} ·{" "}
            {r.usarEmojis ? "com" : "sem"} emojis
          </p>
          <p className="mt-1 text-xs">Assinatura: {r.assinatura || "—"}</p>
        </Bloco>
      </div>

      {(sujo || ativada == null) && (
        <div className="flex flex-col items-start gap-3 rounded-3xl bg-cacau p-5 text-creme sm:flex-row sm:items-center sm:p-6">
          <p className="flex-1 text-sm leading-relaxed text-creme/80">
            <strong className="block text-base text-creme">Regra de ouro</strong>A IA nunca passa um valor diferente destes. Se algo fugir das regras (data em
            cima da hora, cidade sem taxa, tipo de festa que vocês não atendem), ela avisa vocês antes.
          </p>
          <button
            type="button"
            onClick={salvar}
            disabled={salvando || !sujo}
            className="botao-liquido inline-flex h-14 shrink-0 items-center gap-2.5 rounded-full px-7 text-[15px] font-bold text-white disabled:opacity-60"
          >
            {salvando ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {sujo ? "Salvar e ativar a IA" : "Nenhuma alteração"}
          </button>
        </div>
      )}
    </div>
  );
}
