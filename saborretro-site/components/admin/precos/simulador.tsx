"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, FlaskConical, MessageCircle } from "lucide-react";
import type { DadosEvento, Pedido, Regras } from "@/lib/tipos";
import { calcularOrcamento } from "@/lib/precificacao";
import { escreverMensagemLocal } from "@/lib/mensagem-local";
import { hojeIso, isoData, numero, reais, reaisCurto } from "@/lib/formatar";
import { DURACOES, TIPOS_EVENTO } from "@/lib/site";
import { cn } from "@/lib/cn";
import { entradaPainel } from "../ui";

function proximoDia(diaSemana: number, minimoDias = 21) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + minimoDias);
  while (d.getDay() !== diaSemana) d.setDate(d.getDate() + 1);
  return isoData(d);
}

const OUTRA = "__outra__";

export function Simulador({ regras, salvas, sujo }: { regras: Regras; salvas: Regras; sujo: boolean }) {
  const [ev, setEv] = useState<DadosEvento>(() => ({
    tipo: "casamento",
    data: proximoDia(6),
    horario: "19:00",
    duracaoHoras: regras.horasIncluidas,
    convidados: 120,
    cidade: regras.cidadeBase,
    local: "",
    pacote: "indefinido",
    sabores: ["morango", "baunilha"],
    observacoes: "",
  }));
  const [verMensagem, setVerMensagem] = useState(false);
  const set = (p: Partial<DadosEvento>) => setEv((e) => ({ ...e, ...p }));

  const cidades = useMemo(
    () => Array.from(new Set([regras.cidadeBase, ...regras.cidadesSemTaxa, ...regras.taxasCidades.map((t) => t.cidade)].map((c) => c.trim()).filter(Boolean))),
    [regras],
  );
  const cidadeConhecida = cidades.includes(ev.cidade);
  const hoje = hojeIso();
  const o = useMemo(() => calcularOrcamento(ev, { ...regras, configurado: true }, hoje), [ev, regras, hoje]);
  const antes = useMemo(() => (sujo ? calcularOrcamento(ev, { ...salvas, configurado: true }, hoje).total : o.total), [ev, salvas, sujo, o.total, hoje]);
  const diferenca = o.total - antes;
  const maxRange = Math.max(400, ...regras.faixas.map((f) => f.ate));

  const mensagem = useMemo(() => {
    if (!verMensagem) return "";
    const agora = new Date().toISOString();
    const p: Pedido = {
      id: "SIMULACAO",
      criadoEm: agora,
      atualizadoEm: agora,
      status: "novo",
      origem: "painel",
      cliente: { nome: "Carla Souza", whatsapp: "62900000000" },
      evento: ev,
      historico: [],
    };
    return escreverMensagemLocal({ pedido: p, regras, orcamento: o, hoje });
  }, [verMensagem, ev, regras, o, hoje]);

  return (
    <div className="overflow-hidden rounded-[28px] bg-cacau text-creme shadow-[0_30px_70px_-35px_rgb(42_26_18/0.8)]">
      <div className="border-b border-white/10 px-5 py-4">
        <p className="rotulo flex items-center gap-2 text-[10px] text-maracuja-claro">
          <FlaskConical className="size-3.5" /> Simulador ao vivo
        </p>
        <p className="mt-1 text-sm text-creme/70">Mude qualquer resposta e veja o orçamento que a IA faria.</p>
      </div>

      <div className="grid gap-3 px-5 pt-4">
        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1">
            <span className="text-[11px] font-semibold text-creme/60">Festa</span>
            <select value={ev.tipo} onChange={(e) => set({ tipo: e.target.value })} className={escuro}>
              {TIPOS_EVENTO.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.curto}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1">
            <span className="text-[11px] font-semibold text-creme/60">Pacote</span>
            <select value={ev.pacote} onChange={(e) => set({ pacote: e.target.value })} className={escuro}>
              <option value="indefinido">Não escolheu</option>
              {regras.pacotes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome || "Sem nome"}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1.5">
          <span className="flex justify-between text-[11px] font-semibold text-creme/60">
            Convidados <span className="text-creme tabular-nums">{numero(ev.convidados)}</span>
          </span>
          <input
            type="range"
            min={10}
            max={maxRange}
            step={5}
            value={ev.convidados}
            onChange={(e) => set({ convidados: Number(e.target.value) })}
            className="w-full accent-neon"
            aria-label="Convidados"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1">
            <span className="text-[11px] font-semibold text-creme/60">Data</span>
            <input
              type="date"
              value={ev.data}
              onChange={(e) => e.target.value && set({ data: e.target.value })}
              className={cn(escuroBase, "[color-scheme:dark]")}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-[11px] font-semibold text-creme/60">Duração</span>
            <select value={ev.duracaoHoras} onChange={(e) => set({ duracaoHoras: Number(e.target.value) })} className={escuro}>
              {DURACOES.map((h) => (
                <option key={h} value={h}>
                  {h} horas
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            ["Sábado", 6],
            ["Sexta", 5],
            ["Quarta", 3],
          ].map(([n, d]) => (
            <button
              key={n}
              type="button"
              onClick={() => set({ data: proximoDia(d as number) })}
              className="h-7 rounded-full bg-white/10 px-2.5 text-[11px] font-semibold text-creme/80 hover:bg-white/20"
            >
              Próx. {String(n).toLowerCase()}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const m = regras.mesesAltaTemporada[0];
              if (!m) return;
              const ano = new Date().getFullYear() + (m < new Date().getMonth() + 1 ? 1 : 0);
              const d = new Date(ano, m - 1, 10, 12);
              while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
              set({ data: isoData(d) });
            }}
            disabled={!regras.mesesAltaTemporada.length}
            className="h-7 rounded-full bg-white/10 px-2.5 text-[11px] font-semibold text-creme/80 hover:bg-white/20 disabled:opacity-40"
          >
            Alta temporada
          </button>
        </div>

        <label className="grid gap-1">
          <span className="text-[11px] font-semibold text-creme/60">Cidade</span>
          <select
            value={cidadeConhecida ? ev.cidade : OUTRA}
            onChange={(e) => set({ cidade: e.target.value === OUTRA ? "Outra cidade" : e.target.value })}
            className={escuro}
          >
            {cidades.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value={OUTRA}>Outra cidade (taxa padrão)</option>
          </select>
        </label>
      </div>

      {/* resultado */}
      <div className="mt-4 bg-white/[0.06] px-5 py-5">
        <p className="text-[11px] font-semibold text-creme/60">A IA proporia</p>
        <div className="mt-1 flex flex-wrap items-end gap-x-3 gap-y-1">
          <p key={o.total} className="surgir font-display text-[52px] leading-none tracking-wide text-white tabular-nums">
            {reaisCurto(o.total)}
          </p>
          {sujo && Math.abs(diferenca) >= 1 && (
            <p
              className={cn(
                "mb-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold",
                diferenca > 0 ? "bg-maracuja/20 text-maracuja-claro" : "bg-limao/20 text-limao",
              )}
            >
              {diferenca > 0 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}
              {reaisCurto(Math.abs(diferenca))} <span className="font-medium opacity-80">vs. salvo ({reaisCurto(antes)})</span>
            </p>
          )}
        </div>
        <p className="mt-1.5 text-sm text-creme/70">
          {reais(o.porConvidado)} por convidado · sinal {reais(o.sinal)}
        </p>
        <ul className="mt-4 grid gap-1.5 text-[13px]">
          {o.linhas.map((l, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span className="text-creme/75">{l.rotulo}</span>
              <span className={cn("font-semibold whitespace-nowrap tabular-nums", l.valor < 0 && "text-limao")}>
                {l.valor < 0 ? `− ${reais(-l.valor)}` : reais(l.valor)}
              </span>
            </li>
          ))}
        </ul>
        {o.alertas
          .filter((a) => a.nivel === "atencao")
          .map((a, i) => (
            <p key={i} className="mt-3 rounded-xl bg-maracuja/15 px-3 py-2 text-xs text-maracuja-claro">
              {a.texto}
            </p>
          ))}
      </div>

      <div className="px-5 py-4">
        <button
          type="button"
          onClick={() => setVerMensagem((v) => !v)}
          aria-expanded={verMensagem}
          className="inline-flex items-center gap-2 text-sm font-semibold text-creme/85 hover:text-white"
        >
          <MessageCircle className="size-4" />
          {verMensagem ? "Esconder a mensagem" : "Ver como a mensagem ficaria"}
          <ChevronDown className={cn("size-4 transition", verMensagem && "rotate-180")} />
        </button>
        {verMensagem && (
          <div className="surgir mt-3 rounded-2xl rounded-tl-md bg-[#dcf8c6] p-4 text-[13.5px] leading-relaxed whitespace-pre-wrap text-[#1b2a1e]">
            {mensagem}
          </div>
        )}
        {verMensagem && (
          <p className="mt-2 text-[11px] text-creme/50">
            Prévia com uma cliente fictícia. Com o Claude ligado, o texto fica mais natural, mas os valores são sempre estes.
          </p>
        )}
      </div>
    </div>
  );
}

const escuroBase = cn(entradaPainel, "h-10 rounded-xl bg-white/10 px-3 text-sm text-creme ring-white/15 focus:ring-white/40 [&>option]:text-cacau");
const escuro = cn(escuroBase, "selecao-painel");
