"use client";

import type { DadosCliente, DadosEvento, Regras } from "@/lib/tipos";
import { COMO_CONHECEU, DURACOES, SABORES, TIPOS_EVENTO } from "@/lib/site";
import { mascaraTelefone } from "@/lib/formatar";
import { cn } from "@/lib/cn";
import { entradaPainel } from "./ui";

export interface FormPedido {
  cliente: DadosCliente;
  evento: DadosEvento;
}

export function formVazio(regras: Regras, hoje: string): FormPedido {
  return {
    cliente: { nome: "", whatsapp: "", email: "", comoConheceu: "" },
    evento: {
      tipo: "",
      data: hoje,
      horario: "",
      duracaoHoras: regras.horasIncluidas,
      convidados: 100,
      cidade: regras.cidadeBase,
      local: "",
      pacote: "indefinido",
      sabores: [],
      observacoes: "",
    },
  };
}

function Campo({ rotulo, children, className, dica }: { rotulo: string; children: React.ReactNode; className?: string; dica?: string }) {
  return (
    <label className={cn("grid content-start gap-1.5", className)}>
      <span className="text-[13px] font-semibold text-cacau-2">{rotulo}</span>
      {children}
      {dica && <span className="text-xs text-cacau-3">{dica}</span>}
    </label>
  );
}

const selecao = cn(entradaPainel, "selecao-painel");

export function CamposCliente({ valor, aoMudar }: { valor: DadosCliente; aoMudar: (c: DadosCliente) => void }) {
  const set = (p: Partial<DadosCliente>) => aoMudar({ ...valor, ...p });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Campo rotulo="Nome do cliente">
        <input
          className={entradaPainel}
          value={valor.nome}
          onChange={(e) => set({ nome: e.target.value })}
          placeholder="Ex.: Juliana Martins"
          autoComplete="off"
        />
      </Campo>
      <Campo rotulo="WhatsApp com DDD">
        <input
          className={entradaPainel}
          inputMode="tel"
          value={mascaraTelefone(valor.whatsapp)}
          onChange={(e) => set({ whatsapp: e.target.value.replace(/\D/g, "").slice(0, 11) })}
          placeholder="(62) 99999-0000"
          autoComplete="off"
        />
      </Campo>
      <Campo rotulo="E-mail (opcional)">
        <input
          className={entradaPainel}
          type="email"
          value={valor.email ?? ""}
          onChange={(e) => set({ email: e.target.value })}
          placeholder="nome@email.com"
          autoComplete="off"
        />
      </Campo>
      <Campo rotulo="Como conheceu">
        <select className={selecao} value={valor.comoConheceu ?? ""} onChange={(e) => set({ comoConheceu: e.target.value })}>
          <option value="">Não informado</option>
          {COMO_CONHECEU.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Campo>
    </div>
  );
}

export function CamposEvento({ valor, aoMudar, regras }: { valor: DadosEvento; aoMudar: (e: DadosEvento) => void; regras: Regras }) {
  const set = (p: Partial<DadosEvento>) => aoMudar({ ...valor, ...p });
  const cidades = Array.from(new Set([regras.cidadeBase, ...regras.cidadesSemTaxa, ...regras.taxasCidades.map((t) => t.cidade)].filter(Boolean)));
  const duracoes = Array.from(new Set([...DURACOES, valor.duracaoHoras])).sort((a, b) => a - b);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Campo rotulo="Tipo de festa">
        <select className={selecao} value={valor.tipo} onChange={(e) => set({ tipo: e.target.value })}>
          <option value="" disabled>
            Escolha…
          </option>
          {TIPOS_EVENTO.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nome}
              {regras.eventosAtendidos[t.id] === false ? " (não atendemos)" : ""}
            </option>
          ))}
        </select>
      </Campo>
      <Campo rotulo="Convidados">
        <input
          className={cn(entradaPainel, "tabular-nums")}
          type="number"
          inputMode="numeric"
          min={10}
          max={5000}
          value={valor.convidados || ""}
          onChange={(e) => set({ convidados: Math.max(0, Math.round(Number(e.target.value) || 0)) })}
        />
      </Campo>
      <Campo rotulo="Data">
        <input className={entradaPainel} type="date" value={valor.data} onChange={(e) => set({ data: e.target.value })} />
      </Campo>
      <div className="grid grid-cols-2 gap-3">
        <Campo rotulo="Horário">
          <input className={entradaPainel} type="time" value={valor.horario ?? ""} onChange={(e) => set({ horario: e.target.value })} />
        </Campo>
        <Campo rotulo="Duração">
          <select className={selecao} value={valor.duracaoHoras} onChange={(e) => set({ duracaoHoras: Number(e.target.value) })}>
            {duracoes.map((h) => (
              <option key={h} value={h}>
                {h} horas
              </option>
            ))}
          </select>
        </Campo>
      </div>
      <Campo rotulo="Cidade">
        <input
          className={entradaPainel}
          list="cidades-painel"
          value={valor.cidade}
          onChange={(e) => set({ cidade: e.target.value })}
          placeholder="Ex.: Goiânia"
        />
        <datalist id="cidades-painel">
          {cidades.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Campo>
      <Campo rotulo="Local (opcional)">
        <input className={entradaPainel} value={valor.local ?? ""} onChange={(e) => set({ local: e.target.value })} placeholder="Salão, buffet, chácara…" />
      </Campo>
      <Campo rotulo="Pacote" className="sm:col-span-2">
        <select className={selecao} value={valor.pacote} onChange={(e) => set({ pacote: e.target.value })}>
          <option value="indefinido">O cliente ainda não escolheu (a IA usa o padrão)</option>
          {regras.pacotes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </select>
      </Campo>
      <div className="grid gap-2 sm:col-span-2">
        <span className="text-[13px] font-semibold text-cacau-2">Sabores</span>
        <div className="flex flex-wrap gap-2">
          {SABORES.map((s) => {
            const on = valor.sabores.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => set({ sabores: on ? valor.sabores.filter((x) => x !== s.id) : [...valor.sabores, s.id] })}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold ring-1 transition",
                  on ? "bg-cacau text-creme ring-cacau" : "bg-white text-cacau-2 ring-cacau/15 hover:ring-cacau/30",
                )}
              >
                <span className="size-3 rounded-full ring-1 ring-black/10" style={{ background: s.cor }} />
                {s.nome}
              </button>
            );
          })}
        </div>
      </div>
      <Campo rotulo="Observações (opcional)" className="sm:col-span-2">
        <textarea
          className={cn(entradaPainel, "h-auto min-h-24 py-3 leading-relaxed")}
          rows={3}
          value={valor.observacoes ?? ""}
          onChange={(e) => set({ observacoes: e.target.value })}
          placeholder="Tema da festa, pedidos especiais, onde o carrinho deve ficar…"
        />
      </Campo>
    </div>
  );
}
