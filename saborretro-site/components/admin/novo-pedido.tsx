"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Calculator, Sparkles } from "lucide-react";
import type { Regras } from "@/lib/tipos";
import { esquemaNovoPedido } from "@/lib/pedidos";
import { calcularOrcamento } from "@/lib/precificacao";
import { hojeIso, reais, reaisCurto, somarDias } from "@/lib/formatar";
import { usePainel } from "./provedor";
import { CamposCliente, CamposEvento, formVazio, type FormPedido } from "./campos";
import { Carregando } from "./comum";
import { Botao, Cartao } from "./ui";

export function NovoPedidoPainel() {
  const { estado } = usePainel();
  if (!estado) return <Carregando linhas={2} />;
  return <Formulario regras={estado.regras} />;
}

function Formulario({ regras }: { regras: Regras }) {
  const { loja, avisar } = usePainel();
  const router = useRouter();
  const [form, setForm] = useState<FormPedido>(() => formVazio(regras, somarDias(hojeIso(), 30)));
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const orc = useMemo(() => (form.evento.tipo && form.evento.convidados > 0 ? calcularOrcamento(form.evento, regras) : null), [form.evento, regras]);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const r = esquemaNovoPedido.safeParse(form);
    if (!r.success) {
      setErro(r.error.issues[0]?.message ?? "Confira os dados.");
      return;
    }
    setErro(null);
    setSalvando(true);
    try {
      const p = await loja.criar(r.data, "painel");
      avisar("Pedido cadastrado. A IA já está preparando a resposta ✨");
      router.push(`/admin/pedidos/${p.id}`);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não consegui salvar.");
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={salvar} className="grid gap-6">
      <div className="surgir">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-cacau-2 hover:text-cacau">
          <ArrowLeft className="size-4" /> Todos os pedidos
        </Link>
        <h1 className="mt-4 text-[clamp(26px,3vw,36px)] leading-tight font-bold tracking-tight">Novo pedido</h1>
        <p className="mt-1 text-cacau-2">
          Chegou pelo telefone, pelo Instagram ou por indicação? Cadastre aqui: a IA calcula e escreve a resposta do mesmo jeito.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-6">
          <Cartao className="p-5 sm:p-6">
            <h2 className="rotulo text-[10px] text-cacau-3">O evento</h2>
            <div className="mt-4">
              <CamposEvento valor={form.evento} aoMudar={(evento) => setForm((f) => ({ ...f, evento }))} regras={regras} />
            </div>
          </Cartao>
          <Cartao className="p-5 sm:p-6">
            <h2 className="rotulo text-[10px] text-cacau-3">Cliente</h2>
            <div className="mt-4">
              <CamposCliente valor={form.cliente} aoMudar={(cliente) => setForm((f) => ({ ...f, cliente }))} />
            </div>
          </Cartao>
        </div>

        <div className="grid gap-4 lg:sticky lg:top-24">
          <Cartao className="p-5">
            <p className="rotulo flex items-center gap-2 text-[10px] text-cacau-3">
              <Calculator className="size-3.5" /> Prévia pelas regras
            </p>
            {orc ? (
              <>
                <p className="mt-2 font-display text-5xl leading-none tabular-nums">{reaisCurto(orc.total)}</p>
                <p className="mt-2 text-sm text-cacau-2">
                  {reais(orc.porConvidado)} por convidado · Pacote {orc.pacote.nome}
                </p>
                <ul className="mt-4 grid gap-1.5 text-[13px]">
                  {orc.linhas.map((l, i) => (
                    <li key={i} className="flex justify-between gap-3 text-cacau-2">
                      <span>{l.rotulo}</span>
                      <span className="font-semibold whitespace-nowrap tabular-nums">{l.valor < 0 ? `− ${reais(-l.valor)}` : reais(l.valor)}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-3 text-sm text-cacau-3">Escolha o tipo de festa e a quantidade de convidados para ver o valor.</p>
            )}
          </Cartao>
          {erro && <p className="rounded-2xl bg-[#ffe1ea] px-4 py-3 text-sm font-medium text-morango-escuro">{erro}</p>}
          <Botao type="submit" variante="neon" tamanho="lg" disabled={salvando} className="w-full">
            <Sparkles /> Salvar e gerar resposta
          </Botao>
        </div>
      </div>
    </form>
  );
}
