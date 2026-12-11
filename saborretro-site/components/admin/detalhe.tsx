"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  CircleCheck,
  Clock,
  Copy,
  IceCreamCone,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Package,
  Pencil,
  Phone,
  RotateCcwClock,
  Save,
  Sparkles,
  StickyNote,
  Trash,
  Users,
  X,
} from "lucide-react";
import type { ItemHistorico, Pedido, Regras, StatusPedido } from "@/lib/tipos";
import { esquemaNovoPedido, ORDEM_STATUS, STATUS } from "@/lib/pedidos";
import { calcularOrcamento } from "@/lib/precificacao";
import { dataHora, dataPorExtenso, diasAte, haQuanto, numero, reais, telefoneBR, whatsappInternacional } from "@/lib/formatar";
import { nomeSabor, SABORES, tipoEvento } from "@/lib/site";
import { cn } from "@/lib/cn";
import { usePainel } from "./provedor";
import { AvatarEvento, copiarTexto } from "./comum";
import { CamposCliente, CamposEvento, type FormPedido } from "./campos";
import { RespostaIA } from "./resposta-ia";
import { Botao, CampoNumero, Cartao, classeBotao, entradaPainel } from "./ui";
import { quando } from "./inicio";

export function DetalhePedido({ id }: { id: string }) {
  const { estado } = usePainel();
  if (!estado) {
    return (
      <div className="grid gap-4" aria-busy="true">
        <div className="h-24 animate-pulse rounded-3xl bg-white/70" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-96 animate-pulse rounded-3xl bg-white/70" />
          <div className="h-[520px] animate-pulse rounded-3xl bg-white/70" />
        </div>
      </div>
    );
  }
  const pedido = estado.pedidos.find((p) => p.id === id);
  if (!pedido) {
    return (
      <Cartao className="mx-auto max-w-md p-8 text-center">
        <p className="text-lg font-bold">Pedido não encontrado</p>
        <p className="mt-2 text-sm text-cacau-3">Ele pode ter sido excluído ou o endereço está incompleto.</p>
        <Link href="/admin" className={classeBotao("primario", "md", "mt-5")}>
          <ArrowLeft /> Voltar aos pedidos
        </Link>
      </Cartao>
    );
  }
  return <Conteudo key={pedido.id} pedido={pedido} regras={estado.regras} />;
}

const inicial = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Compara dois objetos ignorando a ordem das chaves e tratando vazio como ausente. */
function mesmo(a: object, b: object) {
  const n = (o: object) =>
    JSON.stringify(
      Object.entries(o)
        .filter(([, v]) => v !== undefined && v !== "" && v !== null)
        .sort(([x], [y]) => x.localeCompare(y)),
    );
  return n(a) === n(b);
}

const MOTIVOS = ["Achou caro", "Data indisponível", "Não respondeu", "Escolheu outra opção", "Desistiu da festa"];

function Conteudo({ pedido, regras }: { pedido: Pedido; regras: Regras }) {
  const { loja, avisar } = usePainel();
  const router = useRouter();
  const [editando, setEditando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const orc = useMemo(() => calcularOrcamento(pedido.evento, regras), [pedido.evento, regras]);
  const t = tipoEvento(pedido.evento.tipo);
  const dias = diasAte(pedido.evento.data);

  async function mudarStatus(s: StatusPedido) {
    try {
      await loja.alterar(pedido.id, {
        status: s,
        ...((s === "fechado" || s === "realizado") && pedido.valorFechado == null ? { valorFechado: pedido.resposta?.valor ?? orc.total } : {}),
      });
      avisar(`Status: ${STATUS[s].nome}`);
    } catch (e) {
      avisar(e instanceof Error ? e.message : "Não consegui mudar o status.", "erro");
    }
  }

  async function excluir() {
    if (!excluindo) {
      setExcluindo(true);
      setTimeout(() => setExcluindo(false), 4000);
      return;
    }
    try {
      await loja.excluir(pedido.id);
      avisar("Pedido excluído.");
      router.push("/admin");
    } catch (e) {
      avisar(e instanceof Error ? e.message : "Não consegui excluir.", "erro");
    }
  }

  return (
    <div className="grid gap-6">
      {/* topo */}
      <div className="surgir">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-cacau-2 hover:text-cacau">
          <ArrowLeft className="size-4" /> Todos os pedidos
        </Link>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <AvatarEvento tipo={pedido.evento.tipo} tamanho="lg" />
            <div className="min-w-0">
              <h1 className="truncate text-[clamp(24px,3vw,34px)] leading-tight font-bold tracking-tight">{pedido.cliente.nome}</h1>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-cacau-2">
                <span className="font-semibold">{t.nome}</span>
                <span className="text-cacau-3">·</span>
                <span>{inicial(dataPorExtenso(pedido.evento.data, false))}</span>
                <span className="text-cacau-3">·</span>
                <span>{numero(pedido.evento.convidados)} convidados</span>
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-cacau-3">
                <span className="font-mono">{pedido.id}</span>
                <span>·</span>
                <span title={dataHora(pedido.criadoEm)}>
                  {pedido.origem === "painel" ? "Cadastrado no painel" : "Recebido pelo site"} {haQuanto(pedido.criadoEm)}
                </span>
                {pedido.origem === "exemplo" && (
                  <span className="rounded-md bg-cacau/6 px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase">exemplo fictício</span>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SeletorStatus status={pedido.status} aoMudar={mudarStatus} />
            {pedido.origem !== "exemplo" && (
              <a
                href={`https://wa.me/${whatsappInternacional(pedido.cliente.whatsapp)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={classeBotao("secundario", "md")}
                title="Abrir a conversa com o cliente"
                aria-label="Abrir a conversa no WhatsApp"
              >
                <MessageCircle className="text-[#1fa855]" /> <span className="hidden sm:inline">Conversa</span>
              </a>
            )}
            <Botao variante="secundario" onClick={() => setEditando((v) => !v)} aria-pressed={editando}>
              <Pencil /> {editando ? "Fechar edição" : "Editar"}
            </Botao>
            <Botao variante={excluindo ? "perigo" : "fantasma"} onClick={excluir} title="Excluir pedido">
              <Trash /> {excluindo ? "Confirmar exclusão" : <span className="sr-only">Excluir</span>}
            </Botao>
          </div>
        </div>
      </div>

      {editando && <Edicao pedido={pedido} regras={regras} aoFechar={() => setEditando(false)} />}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* IA (no celular vem primeiro) */}
        <div className="lg:order-2">
          <RespostaIA key={pedido.id} pedido={pedido} regras={regras} />
        </div>

        <div className="grid gap-6 lg:order-1">
          <Cartao className="p-5 sm:p-6">
            <h2 className="rotulo text-[10px] text-cacau-3">O evento</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Info icone={<CalendarDays />} rotulo="Data">
                <span>{inicial(dataPorExtenso(pedido.evento.data))}</span>
                <span className={cn("block text-xs", dias >= 0 && dias < regras.antecedenciaMinimaDias ? "font-semibold text-[#c27803]" : "text-cacau-3")}>
                  {quando(pedido.evento.data)}
                </span>
              </Info>
              <Info icone={<Clock />} rotulo="Horário e duração">
                {pedido.evento.horario ? `${pedido.evento.horario} · ` : ""}
                {pedido.evento.duracaoHoras} horas
                {orc.horasExtras > 0 && (
                  <span className="block text-xs text-cacau-3">
                    {orc.horasExtras} além das {regras.horasIncluidas} incluídas
                  </span>
                )}
              </Info>
              <Info icone={<Users />} rotulo="Convidados">
                {numero(pedido.evento.convidados)}
                <span className="block text-xs text-cacau-3">{orc.faixaRotulo}</span>
              </Info>
              <Info icone={<MapPin />} rotulo="Onde">
                {pedido.evento.cidade}
                {pedido.evento.local && <span className="block text-xs text-cacau-3">{pedido.evento.local}</span>}
                {orc.taxaDeslocamento > 0 && <span className="block text-xs text-cacau-3">deslocamento {reais(orc.taxaDeslocamento)}</span>}
              </Info>
              <Info icone={<Package />} rotulo="Pacote">
                {orc.pacote.nome}
                <span className="block text-xs text-cacau-3">
                  {orc.pacoteEscolhidoPeloCliente ? "escolhido pelo cliente" : "o cliente não escolheu (usamos o padrão)"}
                </span>
              </Info>
              <Info icone={<IceCreamCone />} rotulo="Sabores">
                {pedido.evento.sabores.length ? (
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    {pedido.evento.sabores.map((s) => (
                      <span key={s} className="inline-flex items-center gap-1.5 rounded-full bg-creme px-2.5 py-0.5 text-xs font-semibold">
                        <span className="size-2.5 rounded-full ring-1 ring-black/10" style={{ background: SABORES.find((x) => x.id === s)?.cor ?? "#ddd" }} />
                        {nomeSabor(s)}
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="text-cacau-3">vão escolher depois</span>
                )}
              </Info>
            </dl>
            {pedido.evento.observacoes && (
              <blockquote className="mt-5 rounded-2xl bg-creme/70 px-4 py-3.5 text-[15px] leading-relaxed text-cacau-2">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-cacau-3">
                  <MessageSquareText className="size-3.5" /> O cliente escreveu
                </span>
                “{pedido.evento.observacoes}”
              </blockquote>
            )}
          </Cartao>

          <Cartao className="p-5 sm:p-6">
            <h2 className="rotulo text-[10px] text-cacau-3">Cliente</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Info icone={<Phone />} rotulo="WhatsApp">
                <span className="inline-flex items-center gap-1.5">
                  {telefoneBR(pedido.cliente.whatsapp)}
                  <button
                    type="button"
                    className="grid size-7 place-items-center rounded-lg text-cacau-3 hover:bg-creme hover:text-cacau"
                    title="Copiar número"
                    onClick={async () => avisar((await copiarTexto(telefoneBR(pedido.cliente.whatsapp))) ? "Número copiado." : "Não consegui copiar.")}
                  >
                    <Copy className="size-3.5" />
                  </button>
                </span>
              </Info>
              {pedido.cliente.email && (
                <Info icone={<Mail />} rotulo="E-mail">
                  <a href={`mailto:${pedido.cliente.email}`} className="block truncate hover:underline" title={pedido.cliente.email}>
                    {pedido.cliente.email}
                  </a>
                </Info>
              )}
              {pedido.cliente.comoConheceu && (
                <Info icone={<Sparkles />} rotulo="Como conheceu">
                  {pedido.cliente.comoConheceu}
                </Info>
              )}
            </dl>
          </Cartao>

          {(pedido.status === "fechado" || pedido.status === "realizado" || pedido.status === "perdido") && (
            <Fechamento pedido={pedido} sugerido={pedido.resposta?.valor ?? orc.total} />
          )}

          <Historico pedido={pedido} />
        </div>
      </div>
    </div>
  );
}

function Info({ icone, rotulo, children }: { icone: React.ReactNode; rotulo: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-creme text-cacau-2 [&_svg]:size-4">{icone}</span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold text-cacau-3">{rotulo}</dt>
        <dd className="mt-0.5 text-[15px] font-medium">{children}</dd>
      </div>
    </div>
  );
}

function SeletorStatus({ status, aoMudar }: { status: StatusPedido; aoMudar: (s: StatusPedido) => void }) {
  const s = STATUS[status];
  return (
    <label
      className="relative inline-flex h-11 cursor-pointer items-center gap-2 rounded-2xl pr-3 pl-3.5 text-sm font-bold ring-1 ring-black/5"
      style={{ background: s.fundo, color: s.cor }}
    >
      <span className="size-2 rounded-full" style={{ background: s.cor }} />
      {s.nome}
      <ChevronDown className="size-4 opacity-70" />
      <select
        value={status}
        onChange={(e) => aoMudar(e.target.value as StatusPedido)}
        aria-label="Status do pedido"
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {ORDEM_STATUS.map((x) => (
          <option key={x} value={x}>
            {STATUS[x].nome} — {STATUS[x].descricao}
          </option>
        ))}
      </select>
    </label>
  );
}

function Edicao({ pedido, regras, aoFechar }: { pedido: Pedido; regras: Regras; aoFechar: () => void }) {
  const { loja, avisar } = usePainel();
  const [form, setForm] = useState<FormPedido>(() => ({
    cliente: { email: "", comoConheceu: "", ...pedido.cliente },
    evento: { horario: "", local: "", observacoes: "", ...pedido.evento },
  }));
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    const r = esquemaNovoPedido.safeParse(form);
    if (!r.success) {
      setErro(r.error.issues[0]?.message ?? "Confira os dados.");
      return;
    }
    setErro(null);
    setSalvando(true);
    const mudouCliente = !mesmo(r.data.cliente, pedido.cliente);
    const mudouEvento = !mesmo(r.data.evento, pedido.evento);
    try {
      if (mudouCliente || mudouEvento) {
        await loja.alterar(pedido.id, {
          ...(mudouCliente ? { cliente: r.data.cliente } : {}),
          ...(mudouEvento ? { evento: r.data.evento } : {}),
        });
        avisar("Dados atualizados. O cálculo da IA já usa os novos dados.");
      }
      aoFechar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não consegui salvar.");
    }
    setSalvando(false);
  }

  return (
    <Cartao className="surgir p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Editar pedido</h2>
        <button
          type="button"
          onClick={aoFechar}
          className="grid size-9 place-items-center rounded-xl text-cacau-3 hover:bg-creme hover:text-cacau"
          aria-label="Fechar edição"
        >
          <X className="size-4" />
        </button>
      </div>
      <p className="mt-1 text-sm text-cacau-3">Mudou a quantidade de convidados, a data ou o pacote? Atualize aqui e a IA recalcula na hora.</p>
      <div className="mt-5 grid gap-6">
        <CamposEvento valor={form.evento} aoMudar={(evento) => setForm((f) => ({ ...f, evento }))} regras={regras} />
        <div className="border-t border-cacau/8 pt-5">
          <CamposCliente valor={form.cliente} aoMudar={(cliente) => setForm((f) => ({ ...f, cliente }))} />
        </div>
      </div>
      {erro && <p className="mt-4 rounded-2xl bg-[#ffe1ea] px-4 py-3 text-sm font-medium text-morango-escuro">{erro}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <Botao variante="fantasma" onClick={aoFechar}>
          Cancelar
        </Botao>
        <Botao variante="primario" onClick={salvar} disabled={salvando}>
          <Save /> Salvar alterações
        </Botao>
      </div>
    </Cartao>
  );
}

function Fechamento({ pedido, sugerido }: { pedido: Pedido; sugerido: number }) {
  const { loja, avisar } = usePainel();
  const [valor, setValor] = useState(pedido.valorFechado ?? sugerido);
  const [motivo, setMotivo] = useState(pedido.motivoPerda ?? "");
  const perdido = pedido.status === "perdido";

  async function salvar() {
    try {
      await loja.alterar(
        pedido.id,
        perdido ? { motivoPerda: motivo.trim(), nota: motivo.trim() ? `Motivo: ${motivo.trim()}` : undefined } : { valorFechado: valor },
      );
      avisar(perdido ? "Motivo registrado." : "Valor fechado salvo.");
    } catch (e) {
      avisar(e instanceof Error ? e.message : "Não consegui salvar.", "erro");
    }
  }

  return (
    <Cartao className={cn("p-5 sm:p-6", !perdido && "ring-[#bfe5cc]")}>
      <h2 className="rotulo flex items-center gap-2 text-[10px] text-cacau-3">
        {perdido ? <X className="size-3.5" /> : <CircleCheck className="size-3.5 text-[#1d7a4b]" />}
        {perdido ? "Por que não fechou?" : "Fechamento"}
      </h2>
      {perdido ? (
        <div className="mt-4 grid gap-3">
          <div className="flex flex-wrap gap-2">
            {MOTIVOS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMotivo(m)}
                aria-pressed={motivo === m}
                className={cn(
                  "h-9 rounded-full px-3.5 text-[13px] font-semibold ring-1 transition",
                  motivo === m ? "bg-cacau text-creme ring-cacau" : "bg-white text-cacau-2 ring-cacau/15 hover:ring-cacau/30",
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input className={entradaPainel} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ou escreva o motivo" />
            <Botao variante="primario" onClick={salvar}>
              Salvar
            </Botao>
          </div>
          <p className="text-xs text-cacau-3">Ajuda a entender o que acontece com os pedidos que não fecham.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <CampoNumero valor={valor} aoMudar={setValor} prefixo="R$" min={0} passo={10} largura="w-44" rotulo="Valor fechado" />
            <Botao variante="primario" onClick={salvar}>
              <Save /> Salvar valor
            </Botao>
          </div>
          <p className="text-xs text-cacau-3">
            Valor combinado com o cliente{pedido.valorFechado != null ? ` (salvo: ${reais(pedido.valorFechado)})` : ""}. Entra no total de eventos fechados do
            painel.
          </p>
        </div>
      )}
    </Cartao>
  );
}

const ICONE_HISTORICO: Record<ItemHistorico["tipo"], React.ReactNode> = {
  criado: <Sparkles />,
  status: <CircleCheck />,
  nota: <StickyNote />,
  resposta: <MessageSquareText />,
  whatsapp: <MessageCircle />,
  valor: <CircleCheck />,
  edicao: <Pencil />,
};

function Historico({ pedido }: { pedido: Pedido }) {
  const { loja, avisar } = usePainel();
  const [nota, setNota] = useState("");
  const [enviando, setEnviando] = useState(false);
  const itens = pedido.historico.slice().reverse();

  async function anotar(e: React.FormEvent) {
    e.preventDefault();
    if (!nota.trim()) return;
    setEnviando(true);
    try {
      await loja.alterar(pedido.id, { nota: nota.trim() });
      setNota("");
    } catch (err) {
      avisar(err instanceof Error ? err.message : "Não consegui salvar a anotação.", "erro");
    }
    setEnviando(false);
  }

  return (
    <Cartao className="p-5 sm:p-6">
      <h2 className="rotulo flex items-center gap-2 text-[10px] text-cacau-3">
        <RotateCcwClock className="size-3.5" /> Anotações e histórico
      </h2>
      <form onSubmit={anotar} className="mt-4 flex gap-2">
        <input
          className={entradaPainel}
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          placeholder="Anotação interna (o cliente não vê)…"
          maxLength={1000}
          aria-label="Nova anotação"
        />
        <Botao type="submit" variante="primario" disabled={!nota.trim() || enviando}>
          Anotar
        </Botao>
      </form>
      <ol className="mt-5 grid gap-0">
        {itens.map((h, i) => (
          <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
            {i < itens.length - 1 && <span className="absolute top-8 bottom-0 left-[15px] w-px bg-cacau/10" aria-hidden />}
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full ring-4 ring-white [&_svg]:size-3.5",
                h.tipo === "nota" ? "bg-[#fff0cf] text-[#8a5300]" : h.tipo === "whatsapp" ? "bg-[#ddf5e7] text-[#1d7a4b]" : "bg-creme text-cacau-2",
              )}
            >
              {ICONE_HISTORICO[h.tipo]}
            </span>
            <div className="min-w-0 pt-1">
              <p className={cn("text-sm", h.tipo === "nota" ? "font-medium text-cacau" : "text-cacau-2")}>{h.texto}</p>
              <p className="mt-0.5 text-xs text-cacau-3">{dataHora(h.em)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Cartao>
  );
}
