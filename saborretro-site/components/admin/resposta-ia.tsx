"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Calculator,
  Check,
  ChevronDown,
  CircleExclamationPoint,
  Copy,
  Info,
  LoaderCircle,
  MessageCircle,
  PenLine,
  RefreshCw,
  Scale,
  Sparkles,
  TriangleExclamationPoint,
  Undo2,
  Wand,
} from "lucide-react";
import type { Pedido, Regras, RespostaSalva } from "@/lib/tipos";
import { escreverMensagem } from "@/lib/cliente/loja";
import { calcularOrcamento, conferirMensagem } from "@/lib/precificacao";
import { numero, primeiroNome, reais, reaisCurto, whatsappInternacional } from "@/lib/formatar";
import { cn } from "@/lib/cn";
import { usePainel } from "./provedor";
import { copiarTexto } from "./comum";
import { Botao, CampoNumero, classeBotao } from "./ui";

const TOM: Record<string, string> = { acolhedor: "acolhedor", profissional: "profissional", descontraido: "descontraído", elegante: "elegante" };

interface Digitacao {
  t0: number;
  dur: number;
  agora: number;
}

/** Revela o texto aos poucos, como se a IA estivesse digitando (o relógio só anda depois de uma geração). */
function useDigitacao() {
  const [anim, setAnim] = useState<Digitacao | null>(null);
  useEffect(() => {
    if (!anim || anim.agora >= anim.t0 + anim.dur) return;
    const raf = requestAnimationFrame((t) => setAnim((a) => (a ? { ...a, agora: t } : a)));
    return () => cancelAnimationFrame(raf);
  }, [anim]);
  const iniciar = (tamanho: number) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = performance.now();
    setAnim({ t0, dur: Math.min(1500, 350 + tamanho * 1.6), agora: t0 });
  };
  const p = anim ? Math.min(1, Math.max(0, (anim.agora - anim.t0) / anim.dur)) : 1;
  return { progresso: p < 1 ? 1 - Math.pow(1 - p, 2) : 1, iniciar };
}

export function RespostaIA({ pedido, regras }: { pedido: Pedido; regras: Regras }) {
  const { modo, loja, avisar, claude } = usePainel();
  const orc = useMemo(() => calcularOrcamento(pedido.evento, regras), [pedido.evento, regras]);
  const salva = pedido.resposta;

  const [valorManual, setValorManual] = useState<number | null>(salva?.ajustado ? salva.valor : null);
  const [ajustando, setAjustando] = useState(false);
  const [rascunhoValor, setRascunhoValor] = useState(salva?.ajustado ? salva.valor : orc.total);
  const [texto, setTexto] = useState(salva?.texto ?? "");
  const [motor, setMotor] = useState(salva?.motor);
  const [aviso, setAviso] = useState<string>();
  const [gerando, setGerando] = useState(false);
  const [variacao, setVariacao] = useState(0);
  const [verConta, setVerConta] = useState(false);
  const digitacao = useDigitacao();
  const digitando = digitacao.progresso < 1;

  const valor = valorManual ?? orc.total;
  const sinal = valor === orc.total ? orc.sinal : Math.round((valor * regras.sinalPercentual) / 100);
  const editado = !!salva && texto !== salva.texto;
  const problemas = useMemo(() => (texto.trim() ? conferirMensagem(texto, orc, regras, valor) : []), [texto, orc, regras, valor]);
  const desatualizada = !!salva && !gerando && (salva.versaoRegras !== regras.versao || (!salva.ajustado && Math.abs(salva.valor - orc.total) > 0.5));
  const nome = primeiroNome(pedido.cliente.nome);
  const exemplo = pedido.origem === "exemplo";
  const linkWhats = `https://wa.me/${exemplo ? "" : whatsappInternacional(pedido.cliente.whatsapp)}?text=${encodeURIComponent(texto)}`;

  async function gerar(opcoes: { valor?: number | null; variacao?: number; automatico?: boolean } = {}) {
    const v = opcoes.valor !== undefined ? opcoes.valor : valorManual;
    setGerando(true);
    setAviso(undefined);
    const t0 = Date.now();
    const r = await escreverMensagem(pedido, regras, { valor: v ?? undefined, variacao: opcoes.variacao ?? variacao, modo });
    const falta = 1100 - (Date.now() - t0);
    if (falta > 0) await new Promise((ok) => setTimeout(ok, falta));
    setTexto(r.texto);
    setMotor(r.motor);
    setAviso(r.aviso);
    digitacao.iniciar(r.texto.length);
    setGerando(false);
    const resposta: RespostaSalva = {
      texto: r.texto,
      valor: r.valor,
      motor: r.motor,
      geradaEm: new Date().toISOString(),
      versaoRegras: regras.versao,
      ...(v != null ? { ajustado: true } : {}),
    };
    try {
      await loja.alterar(pedido.id, { resposta });
    } catch (e) {
      avisar(e instanceof Error ? e.message : "Não consegui salvar a mensagem.", "erro");
    }
    if (!opcoes.automatico) avisar("Mensagem nova pronta ✨");
  }

  // Primeira visita (ou regras novas num pedido ainda em aberto): a IA já deixa a resposta pronta.
  useEffect(() => {
    const precisa = !salva || (salva.versaoRegras !== regras.versao && (pedido.status === "novo" || pedido.status === "em_atendimento"));
    if (!precisa) return;
    const t = setTimeout(() => gerar({ automatico: true }), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function salvarTexto() {
    if (!salva || !editado) return;
    try {
      await loja.alterar(pedido.id, { resposta: { ...salva, texto } });
    } catch (e) {
      avisar(e instanceof Error ? e.message : "Não consegui salvar.", "erro");
    }
  }

  async function copiar() {
    const ok = await copiarTexto(texto);
    avisar(ok ? "Mensagem copiada! Agora é só colar na conversa." : "Não consegui copiar. Selecione o texto e copie.", ok ? "ok" : "erro");
    if (ok) salvarTexto();
  }

  async function registrarEnvio() {
    try {
      await loja.alterar(pedido.id, {
        registrarWhatsapp: true,
        ...(editado && salva ? { resposta: { ...salva, texto } } : {}),
      });
      if (pedido.status === "novo" || pedido.status === "em_atendimento") avisar("WhatsApp aberto. O pedido foi para “Proposta enviada”.");
    } catch {}
  }

  function aplicarValor(v: number | null) {
    setValorManual(v);
    setAjustando(false);
    gerar({ valor: v });
  }

  return (
    <section className="borda-ia relative overflow-hidden rounded-[28px] shadow-[0_30px_70px_-40px_rgb(255_61_127/0.55)]" aria-labelledby="titulo-ia">
      {/* cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cacau/8 bg-[linear-gradient(120deg,#fff1f5,#fff8ec)] px-5 py-4 sm:px-6">
        <h2 id="titulo-ia" className="inline-flex items-center gap-2 font-bold">
          <span className="grid size-8 place-items-center rounded-xl bg-[linear-gradient(140deg,#ff3d7f,#f6a93b)] text-white">
            <Sparkles className="size-4" />
          </span>
          Resposta pronta da IA
        </h2>
        <Link
          href="/admin/precos"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-cacau-2 ring-1 ring-cacau/10 hover:text-cacau"
          title="Os valores saem destas regras. Clique para ver ou editar."
        >
          <Scale className="size-3.5" />
          {regras.configurado ? `Regras v${regras.versao}` : "Regras de exemplo"}
        </Link>
      </div>

      {/* 1. cálculo */}
      <div className="px-5 pt-5 sm:px-6">
        <p className="rotulo flex items-center gap-2 text-[10px] text-cacau-3">
          <Calculator className="size-3.5" /> 1 · Cálculo pelas regras de vocês
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-display text-[clamp(44px,5vw,60px)] leading-none tracking-wide tabular-nums">{reaisCurto(valor)}</p>
            <p className="mt-2 text-sm text-cacau-2">
              {reais(valor / Math.max(1, pedido.evento.convidados))} por convidado · Pacote {orc.pacote.nome}
              {!orc.pacoteEscolhidoPeloCliente && " (padrão)"}
            </p>
          </div>
          {!ajustando && (
            <Botao variante="secundario" tamanho="sm" onClick={() => (setRascunhoValor(valor), setAjustando(true))} disabled={gerando}>
              <PenLine /> Ajustar valor
            </Botao>
          )}
        </div>

        {valorManual != null && !ajustando && (
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-[#e1eeff] px-3.5 py-2.5 text-[13px] text-[#1f4f8f]">
            <Info className="size-4 shrink-0" />
            Valor definido por vocês para este cliente. O cálculo das regras dá {reaisCurto(orc.total)}.
            <button type="button" onClick={() => aplicarValor(null)} className="font-semibold underline underline-offset-2" disabled={gerando}>
              Voltar ao calculado
            </button>
          </p>
        )}

        {ajustando && (
          <div className="mt-3 grid gap-3 rounded-2xl bg-creme/70 p-4 ring-1 ring-cacau/8">
            <p className="text-sm text-cacau-2">
              Quer fazer um valor especial para {nome || "este cliente"}? A IA reescreve a mensagem com ele (sinal e restante são recalculados).
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <CampoNumero valor={rascunhoValor} aoMudar={setRascunhoValor} prefixo="R$" min={0} passo={10} largura="w-40" rotulo="Valor da proposta" />
              <Botao
                variante="primario"
                tamanho="sm"
                onClick={() => aplicarValor(Math.abs(rascunhoValor - orc.total) < 0.5 ? null : rascunhoValor)}
                disabled={rascunhoValor <= 0}
              >
                <Check /> Usar este valor
              </Botao>
              <Botao variante="fantasma" tamanho="sm" onClick={() => setAjustando(false)}>
                Cancelar
              </Botao>
            </div>
          </div>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-creme/70 px-3.5 py-3">
            <dt className="text-xs text-cacau-3">Sinal para reservar ({regras.sinalPercentual}%)</dt>
            <dd className="mt-0.5 font-bold tabular-nums">{reais(sinal)}</dd>
          </div>
          <div className="rounded-2xl bg-creme/70 px-3.5 py-3">
            <dt className="text-xs text-cacau-3">Restante</dt>
            <dd className="mt-0.5 font-bold tabular-nums">{reais(valor - sinal)}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => setVerConta((v) => !v)}
          aria-expanded={verConta}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-cacau-2 hover:text-cacau"
        >
          <ChevronDown className={cn("size-4 transition", verConta && "rotate-180")} />
          {verConta ? "Esconder a conta" : `Ver a conta (${orc.linhas.length} ${orc.linhas.length === 1 ? "item" : "itens"})`}
        </button>
        {verConta && (
          <table className="surgir mt-2 w-full text-sm">
            <tbody className="divide-y divide-cacau/6">
              {orc.linhas.map((l, i) => (
                <tr key={i}>
                  <td className="py-2 pr-3 text-cacau-2">{l.rotulo}</td>
                  <td className={cn("py-2 text-right font-semibold whitespace-nowrap tabular-nums", l.valor < 0 && "text-[#1d7a4b]")}>
                    {l.valor < 0 ? `− ${reais(-l.valor)}` : reais(l.valor)}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="pt-2.5 font-bold">Total pelas regras</td>
                <td className="pt-2.5 text-right font-bold tabular-nums">{reais(orc.total)}</td>
              </tr>
            </tbody>
          </table>
        )}

        {orc.alertas.length > 0 && (
          <ul className="mt-4 grid gap-2">
            {orc.alertas.map((a, i) => (
              <li
                key={i}
                className={cn(
                  "flex gap-2.5 rounded-2xl px-3.5 py-2.5 text-[13px] leading-snug",
                  a.nivel === "atencao" ? "bg-[#fff0cf] text-[#7a4a00]" : "bg-creme/80 text-cacau-2",
                )}
              >
                {a.nivel === "atencao" ? <TriangleExclamationPoint className="mt-px size-4 shrink-0" /> : <Info className="mt-px size-4 shrink-0" />}
                {a.texto}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 2. mensagem */}
      <div className="mt-6 border-t border-cacau/8 px-5 pt-5 pb-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="rotulo flex items-center gap-2 text-[10px] text-cacau-3">
            <MessageCircle className="size-3.5" /> 2 · Mensagem pronta para {nome || "o cliente"}
          </p>
          {motor && !gerando && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-creme px-2.5 py-1 text-[11px] font-semibold text-cacau-2"
              title={motor === "claude" ? "Escrita pelo Claude e conferida com as regras" : "Escrita pelo redator automático, com os valores das regras"}
            >
              {motor === "claude" ? <Sparkles className="size-3 text-neon" /> : <Wand className="size-3 text-madeira-2" />}
              {motor === "claude" ? "Claude" : "Redator automático"} · tom {TOM[regras.tom]}
            </span>
          )}
        </div>

        {desatualizada && !digitando && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-[#e1eeff] px-3.5 py-2.5 text-[13px] text-[#1f4f8f]">
            <RefreshCw className="size-4 shrink-0" />
            <span className="flex-1">
              {salva && salva.versaoRegras !== regras.versao
                ? "As regras de preço mudaram depois desta mensagem."
                : "Os dados do pedido mudaram depois desta mensagem."}
            </span>
            <button type="button" onClick={() => gerar()} className="font-semibold underline underline-offset-2">
              Atualizar mensagem
            </button>
          </div>
        )}

        {gerando ? (
          <div className="mt-3 rounded-3xl bg-creme/60 p-5 ring-1 ring-cacau/8" aria-live="polite">
            <ul className="grid gap-2.5 text-sm">
              {[
                `Lendo o pedido${nome ? ` de ${nome}` : ""}`,
                `Aplicando as regras de preço${regras.configurado ? ` (v${regras.versao})` : ""}`,
                `Escrevendo no tom ${TOM[regras.tom]}${claude ? " com o Claude" : ""}`,
              ].map((t, i) => (
                <li key={t} className="surgir flex items-center gap-2.5 text-cacau-2" style={{ animationDelay: `${i * 280}ms` }}>
                  <LoaderCircle className="size-4 animate-spin text-neon" style={{ animationDelay: `${i * 120}ms` }} />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-5 grid gap-2">
              {[92, 100, 76, 88, 54].map((w, i) => (
                <div key={i} className="h-3 animate-pulse rounded-full bg-cacau/8" style={{ width: `${w}%`, animationDelay: `${i * 90}ms` }} />
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <textarea
              value={digitando ? texto.slice(0, Math.round(texto.length * digitacao.progresso)) : texto}
              readOnly={digitando}
              onChange={(e) => setTexto(e.target.value)}
              onBlur={salvarTexto}
              aria-label="Mensagem para o cliente"
              rows={Math.min(24, Math.max(10, texto.split("\n").length + 3))}
              className={cn(
                "w-full resize-y rounded-3xl bg-[#f3fbf5] p-4 text-[15px] leading-relaxed whitespace-pre-wrap text-cacau ring-1 ring-[#bfe5cc] outline-none [field-sizing:content] focus:ring-2 focus:ring-[#1fa855]/50 sm:p-5",
                digitando && "cursor-progress",
              )}
            />
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-cacau-3">
              <PenLine className="size-3.5" /> Pode editar à vontade antes de enviar{editado ? " · alterações salvas ao sair do campo" : ""}.
            </p>
          </div>
        )}

        {!gerando && problemas.length > 0 && (
          <div className="mt-3 rounded-2xl bg-[#ffe1ea] px-3.5 py-3 text-[13px] text-[#8a1c3a]">
            <p className="flex items-center gap-2 font-semibold">
              <CircleExclamationPoint className="size-4" /> Atenção: a mensagem não bate com as regras
            </p>
            <ul className="mt-1.5 list-disc pl-6">
              {problemas.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <button type="button" onClick={() => gerar()} className="mt-2 font-semibold underline underline-offset-2">
              Reescrever com os valores certos
            </button>
          </div>
        )}
        {aviso && !gerando && <p className="mt-3 rounded-2xl bg-creme px-3.5 py-2.5 text-[13px] text-cacau-2">{aviso}</p>}

        <div className="mt-4 grid gap-2 sm:grid-cols-[1.4fr_1fr_1fr]">
          <a
            href={texto ? linkWhats : undefined}
            target="_blank"
            rel="noopener noreferrer"
            onClick={registrarEnvio}
            aria-disabled={!texto || gerando}
            className={classeBotao("whatsapp", "lg", cn("w-full", (!texto || gerando) && "pointer-events-none opacity-50"))}
          >
            <MessageCircle /> Enviar no WhatsApp
          </a>
          <Botao variante="primario" tamanho="lg" onClick={copiar} disabled={!texto || gerando} className="w-full">
            <Copy /> Copiar
          </Botao>
          <Botao
            variante="secundario"
            tamanho="lg"
            onClick={() => {
              const v = variacao + 1;
              setVariacao(v);
              gerar({ variacao: v });
            }}
            disabled={gerando}
            className="w-full"
          >
            <RefreshCw className={cn(gerando && "animate-spin")} /> Outra versão
          </Botao>
        </div>
        {exemplo && (
          <p className="mt-2.5 text-xs text-cacau-3">
            Pedido de exemplo (telefone fictício): o WhatsApp abre para você escolher para quem mandar. Teste mandando para você mesmo.
          </p>
        )}
        {editado && salva && (
          <button
            type="button"
            onClick={() => setTexto(salva.texto)}
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-cacau-3 hover:text-cacau"
          >
            <Undo2 className="size-3.5" /> Desfazer minhas edições
          </button>
        )}
        <p className="mt-4 text-xs leading-relaxed text-cacau-3">
          {numero(pedido.evento.convidados)} convidados · valores conferidos com as regras antes de aparecer aqui. A IA não oferece desconto nem muda preço por
          conta própria.
        </p>
      </div>
    </section>
  );
}
