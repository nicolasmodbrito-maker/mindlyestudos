"use client";

import { useState } from "react";
import { Check, Plus, Star, Trash, X } from "lucide-react";
import type { PacoteServico, Regras, TamanhoMensagem, TomDeVoz } from "@/lib/tipos";
import { NOMES_MESES, numero, reais, reaisCurto } from "@/lib/formatar";
import { TIPOS_EVENTO } from "@/lib/site";
import { cn } from "@/lib/cn";
import { AvatarEvento } from "../comum";
import { Alternar, Botao, CampoNumero, entradaPainel, Segmentado } from "../ui";

export interface PropsPasso {
  r: Regras;
  set: (p: Partial<Regras>) => void;
}

export function Pergunta({
  titulo,
  dica,
  children,
  className,
}: {
  titulo: React.ReactNode;
  dica?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-3", className)}>
      <div>
        <p className="font-semibold text-cacau">{titulo}</p>
        {dica && <p className="mt-0.5 text-[13.5px] leading-snug text-cacau-3">{dica}</p>}
      </div>
      {children}
    </div>
  );
}

function Cabecalho({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-[clamp(22px,2.4vw,28px)] leading-tight font-bold tracking-tight">{titulo}</h2>
      <p className="mt-1.5 max-w-2xl leading-relaxed text-cacau-2">{texto}</p>
    </div>
  );
}

/* ───────────────────────────── 1. convidados */
export function PassoConvidados({ r, set }: PropsPasso) {
  const faixas = r.faixas;
  const ultima = faixas
    .slice()
    .sort((a, b) => a.ate - b.ate)
    .at(-1);
  const repetidas = new Set(faixas.map((f) => f.ate)).size !== faixas.length;
  const mudar = (i: number, p: Partial<(typeof faixas)[number]>) => set({ faixas: faixas.map((f, j) => (j === i ? { ...f, ...p } : f)) });

  return (
    <div className="grid gap-8">
      <Cabecalho
        titulo="Quanto vocês cobram por tamanho de festa?"
        texto="Escreva o valor do pacote mais simples para cada faixa de convidados. O tipo de festa e os pacotes ajustam em cima desse valor."
      />
      <Pergunta titulo="Faixas de convidados" dica="A IA procura a primeira faixa que cabe a quantidade do pedido.">
        <div className="overflow-hidden rounded-2xl ring-1 ring-cacau/10">
          <div className="hidden grid-cols-[1fr_1fr_0.9fr_44px] gap-3 bg-creme/70 px-4 py-2.5 text-xs font-semibold text-cacau-3 sm:grid">
            <span>Até quantos convidados</span>
            <span>Valor da festa</span>
            <span>Média por pessoa</span>
            <span />
          </div>
          <ul className="divide-y divide-cacau/8">
            {faixas.map((f, i) => (
              <li key={i} className="grid grid-cols-2 items-center gap-3 px-4 py-3 sm:grid-cols-[1fr_1fr_0.9fr_44px]">
                <CampoNumero
                  valor={f.ate}
                  aoMudar={(v) => mudar(i, { ate: Math.round(v) })}
                  sufixo="pessoas"
                  min={1}
                  rotulo={`Faixa ${i + 1}: até quantos convidados`}
                />
                <CampoNumero valor={f.valor} aoMudar={(v) => mudar(i, { valor: v })} prefixo="R$" min={0} passo={50} rotulo={`Faixa ${i + 1}: valor`} />
                <span className="text-sm text-cacau-3 tabular-nums">≈ {reais(f.ate > 0 ? f.valor / f.ate : 0)} / pessoa</span>
                <button
                  type="button"
                  onClick={() => set({ faixas: faixas.filter((_, j) => j !== i) })}
                  disabled={faixas.length <= 1}
                  className="grid size-10 place-items-center justify-self-end rounded-xl text-cacau-3 hover:bg-[#ffe1ea] hover:text-morango-escuro disabled:opacity-30"
                  aria-label={`Remover faixa ${i + 1}`}
                >
                  <Trash className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
        {repetidas && <p className="text-sm font-medium text-morango-escuro">Duas faixas têm o mesmo limite de convidados. Mude uma delas.</p>}
        <Botao
          variante="secundario"
          tamanho="sm"
          className="w-fit"
          disabled={faixas.length >= 20}
          onClick={() => set({ faixas: [...faixas, { ate: (ultima?.ate ?? 0) + 50, valor: (ultima?.valor ?? 1000) + 400 }] })}
        >
          <Plus /> Adicionar faixa
        </Botao>
      </Pergunta>

      <div className="grid gap-8 sm:grid-cols-2">
        <Pergunta titulo={`E acima de ${numero(ultima?.ate ?? 0)} convidados?`} dica="Valor somado por convidado a mais que a maior faixa.">
          <CampoNumero
            valor={r.valorPorPessoaExtra}
            aoMudar={(v) => set({ valorPorPessoaExtra: v })}
            prefixo="R$"
            sufixo="/pessoa"
            min={0}
            passo={0.5}
            largura="w-52"
          />
        </Pergunta>
        <Pergunta titulo="Valor mínimo de qualquer evento" dica="Nenhum orçamento sai abaixo disso.">
          <CampoNumero valor={r.valorMinimo} aoMudar={(v) => set({ valorMinimo: v })} prefixo="R$" min={0} passo={50} largura="w-52" />
        </Pergunta>
      </div>

      <Pergunta titulo="Arredondar o total" dica="Deixa a proposta com cara de preço fechado (ex.: R$ 3.237 → R$ 3.240).">
        <Segmentado
          valor={r.arredondarPara}
          aoMudar={(v) => set({ arredondarPara: v })}
          opcoes={[
            { valor: 0, rotulo: "Não arredondar" },
            { valor: 5, rotulo: "R$ 5" },
            { valor: 10, rotulo: "R$ 10" },
            { valor: 50, rotulo: "R$ 50" },
            { valor: 100, rotulo: "R$ 100" },
          ]}
        />
      </Pergunta>
    </div>
  );
}

/* ───────────────────────────── 2. tipo de festa */
export function PassoEventos({ r, set }: PropsPasso) {
  const base = r.faixas.find((f) => f.ate >= 100)?.valor ?? r.faixas.at(-1)?.valor ?? 0;
  return (
    <div className="grid gap-6">
      <Cabecalho
        titulo="Cada tipo de festa tem um preço diferente?"
        texto="Use a porcentagem para cobrar mais (ou menos) sobre o valor da faixa. 0% = preço normal. Desligue os tipos de festa que vocês não atendem: a IA avisa antes de responder."
      />
      <ul className="grid gap-2.5">
        {TIPOS_EVENTO.map((t) => {
          const atende = r.eventosAtendidos[t.id] !== false;
          const aj = r.ajustesEvento[t.id] ?? 0;
          return (
            <li
              key={t.id}
              className={cn(
                "flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 ring-1 ring-cacau/10 transition sm:flex-nowrap",
                atende ? "bg-white" : "bg-creme/60",
              )}
            >
              <AvatarEvento tipo={t.id} tamanho="sm" className={cn(!atende && "grayscale opacity-60")} />
              <div className="min-w-0 flex-1">
                <p className={cn("font-semibold", !atende && "text-cacau-3 line-through")}>{t.nome}</p>
                <p className="text-xs text-cacau-3">
                  {atende
                    ? aj
                      ? `Numa festa de R$ ${numero(base)}: ${aj > 0 ? "+" : "−"} ${reaisCurto(Math.abs((base * aj) / 100))}`
                      : "Preço normal da faixa"
                    : "Não atendemos (a IA avisa vocês)"}
                </p>
              </div>
              <CampoNumero
                valor={aj}
                aoMudar={(v) => set({ ajustesEvento: { ...r.ajustesEvento, [t.id]: v } })}
                sufixo="%"
                min={-90}
                max={500}
                largura="w-28"
                rotulo={`Ajuste para ${t.nome}`}
                className={cn(!atende && "pointer-events-none opacity-40")}
              />
              <label className="flex items-center gap-2 text-sm font-medium text-cacau-2">
                <Alternar ligado={atende} aoMudar={(v) => set({ eventosAtendidos: { ...r.eventosAtendidos, [t.id]: v } })} rotulo={`Atendemos ${t.nome}`} />
                <span className="w-16">{atende ? "Atende" : "Não"}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ───────────────────────────── 3. pacotes */
export function PassoPacotes({ r, set }: PropsPasso) {
  const mudar = (id: string, p: Partial<PacoteServico>) => set({ pacotes: r.pacotes.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  return (
    <div className="grid gap-6">
      <Cabecalho
        titulo="Quais pacotes vocês oferecem?"
        texto="Por exemplo: um padrão e um premium. O ajuste em % vale sobre o valor da faixa de convidados. O pacote marcado com estrela é usado quando o cliente não escolhe."
      />
      <div className="grid gap-4">
        {r.pacotes.map((p) => {
          const padrao = r.pacotePadrao === p.id;
          return (
            <div key={p.id} className={cn("rounded-3xl p-4 ring-1 transition sm:p-5", padrao ? "bg-[#fff7f9] ring-morango/50" : "bg-white ring-cacau/10")}>
              <div className="grid gap-3 sm:grid-cols-[1fr_150px_auto]">
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-semibold text-cacau-2">Nome do pacote</span>
                  <input
                    className={entradaPainel}
                    value={p.nome}
                    onChange={(e) => mudar(p.id, { nome: e.target.value })}
                    placeholder="Ex.: Premium"
                    maxLength={40}
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-semibold text-cacau-2">Ajuste no preço</span>
                  <CampoNumero
                    valor={p.ajuste}
                    aoMudar={(v) => mudar(p.id, { ajuste: v })}
                    sufixo="%"
                    min={-90}
                    max={500}
                    rotulo={`Ajuste do pacote ${p.nome}`}
                  />
                </label>
                <div className="flex items-end gap-1">
                  <button
                    type="button"
                    onClick={() => set({ pacotePadrao: p.id })}
                    aria-pressed={padrao}
                    className={cn(
                      "inline-flex h-11 items-center gap-1.5 rounded-2xl px-3.5 text-sm font-semibold transition",
                      padrao ? "bg-morango text-white" : "bg-creme/70 text-cacau-2 hover:bg-creme",
                    )}
                    title="Usado quando o cliente não escolhe o pacote"
                  >
                    <Star className={cn("size-4", padrao && "fill-current")} /> {padrao ? "Padrão" : "Tornar padrão"}
                  </button>
                  <button
                    type="button"
                    disabled={r.pacotes.length <= 1}
                    onClick={() => {
                      const resto = r.pacotes.filter((x) => x.id !== p.id);
                      set({ pacotes: resto, pacotePadrao: padrao ? resto[0].id : r.pacotePadrao });
                    }}
                    className="grid size-11 place-items-center rounded-2xl text-cacau-3 hover:bg-[#ffe1ea] hover:text-morango-escuro disabled:opacity-30"
                    aria-label={`Remover pacote ${p.nome}`}
                  >
                    <Trash className="size-4" />
                  </button>
                </div>
              </div>
              <label className="mt-3 grid gap-1.5">
                <span className="text-[13px] font-semibold text-cacau-2">Uma frase sobre o pacote</span>
                <input className={entradaPainel} value={p.descricao} onChange={(e) => mudar(p.id, { descricao: e.target.value })} maxLength={200} />
              </label>
              <ListaInclui itens={p.inclui} aoMudar={(inclui) => mudar(p.id, { inclui })} />
            </div>
          );
        })}
        <Botao
          variante="secundario"
          tamanho="sm"
          className="w-fit"
          disabled={r.pacotes.length >= 6}
          onClick={() => {
            const id = `pacote-${Date.now().toString(36)}`;
            set({ pacotes: [...r.pacotes, { id, nome: "", ajuste: 0, descricao: "", inclui: [] }] });
          }}
        >
          <Plus /> Adicionar pacote
        </Botao>
      </div>

      <div className="flex items-start justify-between gap-4 rounded-3xl bg-creme/70 p-4 sm:p-5">
        <Pergunta
          titulo="Mostrar os preços “a partir de” no site?"
          dica="Com isso ligado, a seção de pacotes do site mostra o valor de cada pacote por faixa de convidados. Desligado, aparece “sob consulta”."
        >
          <span />
        </Pergunta>
        <Alternar ligado={r.mostrarPrecosNoSite} aoMudar={(v) => set({ mostrarPrecosNoSite: v })} rotulo="Mostrar preços no site" />
      </div>
    </div>
  );
}

function ListaInclui({ itens, aoMudar }: { itens: string[]; aoMudar: (v: string[]) => void }) {
  const [novo, setNovo] = useState("");
  const adicionar = () => {
    const t = novo.trim();
    if (!t || itens.length >= 12) return;
    aoMudar([...itens, t]);
    setNovo("");
  };
  return (
    <div className="mt-3 grid gap-1.5">
      <span className="text-[13px] font-semibold text-cacau-2">O que está incluído</span>
      <ul className="flex flex-wrap gap-1.5">
        {itens.map((it, i) => (
          <li key={i} className="inline-flex items-center gap-1.5 rounded-full bg-white py-1 pr-1 pl-3 text-[13px] ring-1 ring-cacau/12">
            <Check className="size-3.5 text-[#1d7a4b]" />
            {it}
            <button
              type="button"
              onClick={() => aoMudar(itens.filter((_, j) => j !== i))}
              className="grid size-6 place-items-center rounded-full text-cacau-3 hover:bg-creme hover:text-cacau"
              aria-label={`Remover ${it}`}
            >
              <X className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <input
          className={entradaPainel}
          value={novo}
          onChange={(e) => setNovo(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              adicionar();
            }
          }}
          placeholder="Ex.: Coberturas e confeitos coloridos"
          maxLength={120}
        />
        <Botao variante="secundario" onClick={adicionar} disabled={!novo.trim()}>
          <Plus /> Incluir
        </Botao>
      </div>
    </div>
  );
}

/* ───────────────────────────── 4. tempo e deslocamento */
export function PassoDeslocamento({ r, set }: PropsPasso) {
  const [cidadeNova, setCidadeNova] = useState("");
  const addSemTaxa = () => {
    const c = cidadeNova.trim();
    if (!c || r.cidadesSemTaxa.some((x) => x.toLowerCase() === c.toLowerCase())) return setCidadeNova("");
    set({ cidadesSemTaxa: [...r.cidadesSemTaxa, c] });
    setCidadeNova("");
  };
  return (
    <div className="grid gap-8">
      <Cabecalho titulo="Tempo de festa e deslocamento" texto="Quantas horas de sorvete estão incluídas e quanto custa levar o carrinho até cada cidade." />
      <div className="grid gap-8 sm:grid-cols-2">
        <Pergunta titulo="Horas incluídas no pacote" dica="O tempo servindo sorvete, sem contar a montagem.">
          <CampoNumero
            valor={r.horasIncluidas}
            aoMudar={(v) => set({ horasIncluidas: Math.max(1, Math.round(v)) })}
            sufixo="horas"
            min={1}
            max={24}
            largura="w-44"
          />
        </Pergunta>
        <Pergunta titulo="Cada hora a mais custa" dica="Cobrada quando o cliente pede mais tempo.">
          <CampoNumero valor={r.valorHoraExtra} aoMudar={(v) => set({ valorHoraExtra: v })} prefixo="R$" min={0} passo={10} largura="w-44" />
        </Pergunta>
      </div>

      <Pergunta titulo="Cidade de vocês" dica="Eventos aqui não pagam deslocamento.">
        <input
          className={cn(entradaPainel, "max-w-sm")}
          value={r.cidadeBase}
          onChange={(e) => set({ cidadeBase: e.target.value })}
          placeholder="Ex.: Goiânia"
          maxLength={80}
        />
      </Pergunta>

      <Pergunta titulo="Outras cidades sem taxa" dica="Cidades vizinhas onde vocês não cobram deslocamento.">
        <div className="flex flex-wrap gap-1.5">
          {r.cidadesSemTaxa.map((c) => (
            <span key={c} className="inline-flex items-center gap-1 rounded-full bg-white py-1 pr-1 pl-3 text-[13px] font-medium ring-1 ring-cacau/12">
              {c}
              <button
                type="button"
                onClick={() => set({ cidadesSemTaxa: r.cidadesSemTaxa.filter((x) => x !== c) })}
                className="grid size-6 place-items-center rounded-full text-cacau-3 hover:bg-creme"
                aria-label={`Remover ${c}`}
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex max-w-md gap-2">
          <input
            className={entradaPainel}
            value={cidadeNova}
            onChange={(e) => setCidadeNova(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSemTaxa();
              }
            }}
            placeholder="Nome da cidade"
            maxLength={80}
          />
          <Botao variante="secundario" onClick={addSemTaxa} disabled={!cidadeNova.trim()}>
            <Plus /> Adicionar
          </Botao>
        </div>
      </Pergunta>

      <Pergunta titulo="Taxa de deslocamento por cidade" dica="Valor fixo somado ao orçamento quando a festa é nessa cidade.">
        <ul className="grid gap-2">
          {r.taxasCidades.map((t, i) => (
            <li key={i} className="grid grid-cols-[1fr_150px_44px] items-center gap-2">
              <input
                className={entradaPainel}
                value={t.cidade}
                onChange={(e) => set({ taxasCidades: r.taxasCidades.map((x, j) => (j === i ? { ...x, cidade: e.target.value } : x)) })}
                placeholder="Cidade"
                aria-label={`Cidade ${i + 1}`}
                maxLength={80}
              />
              <CampoNumero
                valor={t.valor}
                aoMudar={(v) => set({ taxasCidades: r.taxasCidades.map((x, j) => (j === i ? { ...x, valor: v } : x)) })}
                prefixo="R$"
                min={0}
                passo={10}
                rotulo={`Taxa para ${t.cidade || `cidade ${i + 1}`}`}
              />
              <button
                type="button"
                onClick={() => set({ taxasCidades: r.taxasCidades.filter((_, j) => j !== i) })}
                className="grid size-10 place-items-center rounded-xl text-cacau-3 hover:bg-[#ffe1ea] hover:text-morango-escuro"
                aria-label={`Remover taxa de ${t.cidade}`}
              >
                <Trash className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <Botao
          variante="secundario"
          tamanho="sm"
          className="w-fit"
          disabled={r.taxasCidades.length >= 60}
          onClick={() => set({ taxasCidades: [...r.taxasCidades, { cidade: "", valor: r.taxaDeslocamentoPadrao }] })}
        >
          <Plus /> Adicionar cidade
        </Botao>
      </Pergunta>

      <Pergunta titulo="Qualquer outra cidade" dica="Taxa usada quando a cidade do pedido não está na lista. A IA avisa vocês para conferirem.">
        <CampoNumero valor={r.taxaDeslocamentoPadrao} aoMudar={(v) => set({ taxaDeslocamentoPadrao: v })} prefixo="R$" min={0} passo={10} largura="w-44" />
      </Pergunta>
    </div>
  );
}

/* ───────────────────────────── 5. regras de cobrança */
export function PassoCobranca({ r, set }: PropsPasso) {
  return (
    <div className="grid gap-8">
      <Cabecalho titulo="Regras de cobrança" texto="Dias mais disputados, época do ano, sinal para reservar e como o cliente pode pagar." />
      <div className="grid gap-8 sm:grid-cols-2">
        <Pergunta titulo="Sábado e domingo" dica="Acréscimo sobre o valor da faixa.">
          <CampoNumero
            valor={r.acrescimoFimDeSemana}
            aoMudar={(v) => set({ acrescimoFimDeSemana: v })}
            prefixo="+"
            sufixo="%"
            min={0}
            max={500}
            largura="w-40"
          />
        </Pergunta>
        <Pergunta titulo="Segunda a quinta" dica="Desconto para dias mais tranquilos. Use 0 para não dar desconto.">
          <CampoNumero
            valor={r.descontoDiaDeSemana}
            aoMudar={(v) => set({ descontoDiaDeSemana: Math.min(90, Math.max(0, v)) })}
            prefixo="−"
            sufixo="%"
            min={0}
            max={90}
            largura="w-40"
          />
        </Pergunta>
      </div>

      <Pergunta titulo="Alta temporada" dica="Meses mais procurados (ex.: dezembro). Marque os meses e o acréscimo.">
        <div className="flex flex-wrap gap-1.5">
          {NOMES_MESES.map((m, i) => {
            const on = r.mesesAltaTemporada.includes(i + 1);
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  set({ mesesAltaTemporada: on ? r.mesesAltaTemporada.filter((x) => x !== i + 1) : [...r.mesesAltaTemporada, i + 1].sort((a, b) => a - b) })
                }
                className={cn(
                  "h-9 w-14 rounded-xl text-[13px] font-semibold capitalize ring-1 transition",
                  on ? "bg-maracuja text-cacau ring-maracuja" : "bg-white text-cacau-2 ring-cacau/12 hover:ring-cacau/30",
                )}
              >
                {m.slice(0, 3)}
              </button>
            );
          })}
        </div>
        <CampoNumero
          valor={r.acrescimoAltaTemporada}
          aoMudar={(v) => set({ acrescimoAltaTemporada: v })}
          prefixo="+"
          sufixo="%"
          min={0}
          max={500}
          largura="w-40"
          rotulo="Acréscimo na alta temporada"
        />
      </Pergunta>

      <div className="grid gap-8 sm:grid-cols-2">
        <Pergunta titulo="Antecedência mínima" dica="Pedidos mais em cima da hora chegam com alerta para vocês confirmarem a agenda.">
          <CampoNumero
            valor={r.antecedenciaMinimaDias}
            aoMudar={(v) => set({ antecedenciaMinimaDias: Math.max(0, Math.round(v)) })}
            sufixo="dias"
            min={0}
            largura="w-40"
          />
        </Pergunta>
        <Pergunta titulo="Máximo de convidados" dica="Acima disso a IA avisa vocês antes de responder.">
          <CampoNumero valor={r.maxConvidados} aoMudar={(v) => set({ maxConvidados: Math.max(1, Math.round(v)) })} sufixo="pessoas" min={1} largura="w-44" />
        </Pergunta>
        <Pergunta titulo="Sinal para reservar a data" dica="Porcentagem paga para garantir a data. O resto fica para perto do evento.">
          <CampoNumero
            valor={r.sinalPercentual}
            aoMudar={(v) => set({ sinalPercentual: Math.min(100, Math.max(0, v)) })}
            sufixo="%"
            min={0}
            max={100}
            largura="w-40"
          />
        </Pergunta>
        <Pergunta titulo="Validade da proposta" dica="Por quantos dias o valor fica garantido.">
          <CampoNumero
            valor={r.validadePropostaDias}
            aoMudar={(v) => set({ validadePropostaDias: Math.max(0, Math.round(v)) })}
            sufixo="dias"
            min={0}
            largura="w-40"
          />
        </Pergunta>
      </div>

      <Pergunta titulo="Formas de pagamento" dica="Vai escrita na mensagem, do jeito que estiver aqui.">
        <input
          className={entradaPainel}
          value={r.formasPagamento}
          onChange={(e) => set({ formasPagamento: e.target.value })}
          maxLength={200}
          placeholder="Ex.: Pix, transferência ou cartão em até 3x"
        />
      </Pergunta>
    </div>
  );
}

/* ───────────────────────────── 6. tom de voz */
const TONS: { id: TomDeVoz; nome: string; exemplo: string; emoji: string }[] = [
  { id: "acolhedor", nome: "Acolhedor", exemplo: "Oi, Carla! Que alegria fazer parte do casamento de vocês 💛", emoji: "🤗" },
  { id: "profissional", nome: "Profissional", exemplo: "Olá, Carla, tudo bem? Segue a proposta para o seu evento.", emoji: "💼" },
  { id: "descontraido", nome: "Descontraído", exemplo: "Oiê, Carla! Bora deixar essa festa ainda mais gostosa? 🍦", emoji: "😄" },
  { id: "elegante", nome: "Elegante", exemplo: "Olá, Carla. É um prazer receber o seu contato.", emoji: "✨" },
];

const SUGESTOES_IA = [
  "Não ofereça desconto por conta própria.",
  "Se o cliente pedir algo fora do pacote, diga que vamos verificar e responder em seguida.",
  "Para mais de 300 convidados, diga que vamos montar uma proposta especial.",
  "Sempre lembre que a data só fica reservada depois do sinal.",
  "Não prometa horário de chegada antes de confirmar com a equipe.",
];

export function PassoTom({ r, set }: PropsPasso) {
  return (
    <div className="grid gap-8">
      <Cabecalho
        titulo="Como a IA deve falar com os clientes?"
        texto="O jeito de escrever, o tamanho da mensagem e as regras que a IA tem que seguir ao responder."
      />
      <Pergunta titulo="Tom de voz">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {TONS.map((t) => {
            const on = r.tom === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set({ tom: t.id })}
                className={cn(
                  "rounded-3xl p-4 text-left ring-1 transition",
                  on ? "bg-cacau text-creme ring-cacau" : "bg-white ring-cacau/10 hover:ring-cacau/30",
                )}
              >
                <span className="flex items-center justify-between">
                  <span className="font-semibold">
                    {t.emoji} {t.nome}
                  </span>
                  {on && <Check className="size-4" />}
                </span>
                <span
                  className={cn(
                    "mt-2 block rounded-2xl rounded-tl-md px-3 py-2 text-[13px] leading-snug",
                    on ? "bg-white/10 text-creme/90" : "bg-[#e9f9ee] text-[#1b2a1e]",
                  )}
                >
                  {t.exemplo}
                </span>
              </button>
            );
          })}
        </div>
      </Pergunta>

      <div className="grid gap-8 sm:grid-cols-2">
        <Pergunta titulo="Tamanho da mensagem">
          <Segmentado<TamanhoMensagem>
            valor={r.tamanhoMensagem}
            aoMudar={(v) => set({ tamanhoMensagem: v })}
            opcoes={[
              { valor: "curta", rotulo: "Curta" },
              { valor: "media", rotulo: "Média" },
              { valor: "detalhada", rotulo: "Detalhada" },
            ]}
          />
        </Pergunta>
        <div className="grid gap-4">
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block font-semibold">Usar emojis</span>
              <span className="block text-[13px] text-cacau-3">Com moderação, sem exagero.</span>
            </span>
            <Alternar ligado={r.usarEmojis} aoMudar={(v) => set({ usarEmojis: v })} rotulo="Usar emojis" />
          </label>
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block font-semibold">Mostrar a conta para o cliente</span>
              <span className="block text-[13px] text-cacau-3">Lista cada item (base, sábado, deslocamento…).</span>
            </span>
            <Alternar ligado={r.mostrarDetalhamento} aoMudar={(v) => set({ mostrarDetalhamento: v })} rotulo="Mostrar detalhamento" />
          </label>
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <Pergunta titulo="Assinatura">
          <input
            className={entradaPainel}
            value={r.assinatura}
            onChange={(e) => set({ assinatura: e.target.value })}
            maxLength={80}
            placeholder="Ex.: Ana e Bruno · Sabor Retrô"
          />
        </Pergunta>
        <Pergunta titulo="Pergunta para fechar a mensagem">
          <input
            className={entradaPainel}
            value={r.chamadaFinal}
            onChange={(e) => set({ chamadaFinal: e.target.value })}
            maxLength={200}
            placeholder="Ex.: Posso reservar a data para você?"
          />
        </Pergunta>
      </div>

      <Pergunta titulo="Sempre avisar o cliente sobre" dica="Entra em todas as mensagens (ex.: o que vocês precisam no local).">
        <textarea
          className={cn(entradaPainel, "h-auto min-h-24 py-3 leading-relaxed")}
          rows={3}
          value={r.infoParaCliente}
          onChange={(e) => set({ infoParaCliente: e.target.value })}
          maxLength={600}
        />
      </Pergunta>

      <Pergunta
        titulo="Regras internas para a IA"
        dica="O cliente nunca vê isto. A IA segue estas instruções ao escrever, mas nunca muda os valores calculados."
      >
        <textarea
          className={cn(entradaPainel, "h-auto min-h-28 py-3 leading-relaxed")}
          rows={4}
          value={r.instrucoesIA}
          onChange={(e) => set({ instrucoesIA: e.target.value })}
          maxLength={1500}
        />
        <div className="flex flex-wrap gap-1.5">
          {SUGESTOES_IA.filter((s) => !r.instrucoesIA.includes(s)).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => set({ instrucoesIA: (r.instrucoesIA.trim() ? r.instrucoesIA.trim() + " " : "") + s })}
              className="inline-flex items-center gap-1 rounded-full bg-creme px-3 py-1.5 text-left text-xs font-medium text-cacau-2 hover:bg-creme-2"
            >
              <Plus className="size-3" /> {s}
            </button>
          ))}
        </div>
      </Pergunta>
    </div>
  );
}
