"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Briefcase,
  Cake,
  CalendarDays,
  Check,
  CircleCheck,
  Clock,
  GraduationCap,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Minus,
  PartyPopper,
  Plus,
  Send,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { DadosPublicos } from "@/lib/publico";
import type { NovoPedido } from "@/lib/tipos";
import { esquemaNovoPedido } from "@/lib/pedidos";
import { COMO_CONHECEU, DURACOES, linkWhatsapp, SABORES, SITE, TIPOS_EVENTO, nomeSabor, tipoEvento } from "@/lib/site";
import { dataPorExtenso, diasAte, hojeIso, mascaraTelefone, numero, primeiroNome, soDigitos } from "@/lib/formatar";
import { EVENTO_PREENCHER, type Preenchimento } from "@/lib/cliente/pagina";
import { lojaLocal, type ModoDados } from "@/lib/cliente/loja";
import { useDadosPublicos } from "@/lib/cliente/publico";
import { cn } from "@/lib/cn";
import { TituloAnimado } from "./efeitos";

const ICONES: Record<string, LucideIcon> = { heart: Heart, cake: Cake, sparkles: Sparkles, briefcase: Briefcase, baby: Baby, graduation: GraduationCap, party: PartyPopper };

interface Form {
  tipo: string;
  data: string;
  horario: string;
  duracaoHoras: number;
  convidados: string;
  cidade: string;
  local: string;
  pacote: string;
  sabores: string[];
  observacoes: string;
  nome: string;
  whatsapp: string;
  email: string;
  comoConheceu: string;
  site: string; // armadilha para robôs
}

const ETAPAS = ["A festa", "Quando e onde", "Do seu jeito", "Seu contato"];

function Campo({ rotulo, icone: Icone, erro, children, dica }: { rotulo: string; icone?: LucideIcon; erro?: string; dica?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="flex items-center gap-1.5 text-sm font-semibold text-cacau">
        {Icone && <Icone className="size-4 opacity-60" />}
        {rotulo}
      </span>
      {children}
      {erro ? <span className="text-sm font-medium text-morango-escuro">{erro}</span> : dica ? <span className="text-xs text-cacau-3">{dica}</span> : null}
    </label>
  );
}

const entrada =
  "h-12 w-full rounded-2xl border border-white/70 bg-white/65 px-4 text-[16px] text-cacau shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)] outline-none transition placeholder:text-cacau-3/70 focus:border-cacau/40 focus:bg-white/90 focus:ring-4 focus:ring-white/60";

export function SecaoOrcamento({ inicial, modo, senhaDemo }: { inicial: DadosPublicos; modo: ModoDados; senhaDemo: string | null }) {
  const dados = useDadosPublicos(inicial, modo);
  const [etapa, setEtapa] = useState(0);
  const [f, setF] = useState<Form>({
    tipo: "",
    data: "",
    horario: "",
    duracaoHoras: inicial.horasIncluidas || 3,
    convidados: "",
    cidade: inicial.cidades[0] ?? "",
    local: "",
    pacote: "",
    sabores: [],
    observacoes: "",
    nome: "",
    whatsapp: "",
    email: "",
    comoConheceu: "",
    site: "",
  });
  const [erros, setErros] = useState<Partial<Record<keyof Form, string>>>({});
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");
  const [enviado, setEnviado] = useState<{ id: string; nome: string; whatsapp: string } | null>(null);
  const [aviso, setAviso] = useState("");
  const caixa = useRef<HTMLDivElement>(null);
  const hoje = hojeIso();

  const tipos = TIPOS_EVENTO.filter((t) => dados.eventosAtendidos[t.id] !== false);
  const muda = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((a) => ({ ...a, [k]: v }));
    setErros((e) => ({ ...e, [k]: undefined }));
  };

  // Recados vindos de outras seções (herói, eventos, pacotes)
  useEffect(() => {
    const aoPreencher = (e: Event) => {
      const p = (e as CustomEvent<Preenchimento>).detail ?? {};
      setEnviado(null);
      setF((a) => ({
        ...a,
        tipo: p.tipo ?? a.tipo,
        pacote: p.pacote ?? a.pacote,
        convidados: p.convidados ? String(p.convidados) : a.convidados,
        sabores: p.sabores ? Array.from(new Set([...a.sabores, ...p.sabores])) : a.sabores,
      }));
      const partes: string[] = [];
      if (p.tipo) partes.push(tipoEvento(p.tipo).nome);
      if (p.pacote) partes.push(`pacote ${dados.pacotes.find((x) => x.id === p.pacote)?.nome ?? ""}`.trim());
      if (p.sabores?.length) partes.push(`sabor ${p.sabores.map(nomeSabor).join(", ")}`);
      if (p.convidados) partes.push(`até ${p.convidados} convidados`);
      setAviso(partes.length ? `Já marcamos: ${partes.join(" · ")}` : "");
      if (p.tipo) setEtapa((e) => (e === 0 ? 1 : e));
    };
    window.addEventListener(EVENTO_PREENCHER, aoPreencher);
    return () => window.removeEventListener(EVENTO_PREENCHER, aoPreencher);
  }, [dados.pacotes]);

  const validar = (n: number) => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (n === 0 && !f.tipo) e.tipo = "Escolha o tipo da festa";
    if (n === 1) {
      if (!f.data) e.data = "Escolha a data";
      else if (f.data < hoje) e.data = "Essa data já passou";
      const c = Number(f.convidados);
      if (!f.convidados || !Number.isFinite(c)) e.convidados = "Quantas pessoas, mais ou menos?";
      else if (c < 10) e.convidados = "Mínimo de 10 convidados";
      if (f.cidade.trim().length < 2) e.cidade = "Em qual cidade vai ser?";
    }
    if (n === 3) {
      if (f.nome.trim().length < 2) e.nome = "Conta pra gente o seu nome";
      const w = soDigitos(f.whatsapp);
      if (w.length < 10 || w.length > 13) e.whatsapp = "WhatsApp com DDD, por favor";
      if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Confira o e-mail";
    }
    setErros(e);
    return Object.keys(e).length === 0;
  };

  const irPara = (n: number) => {
    setEtapa(n);
    setErroEnvio("");
    requestAnimationFrame(() => {
      const r = caixa.current?.getBoundingClientRect();
      if (r && (r.top < 0 || r.top > window.innerHeight * 0.4)) caixa.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };
  const avancar = () => {
    if (validar(etapa)) irPara(Math.min(ETAPAS.length - 1, etapa + 1));
  };

  const enviar = async () => {
    for (let n = 0; n < ETAPAS.length; n++) {
      if (!validar(n)) {
        irPara(n);
        return;
      }
    }
    const pedido: NovoPedido = {
      cliente: { nome: f.nome.trim(), whatsapp: soDigitos(f.whatsapp), email: f.email.trim() || undefined, comoConheceu: f.comoConheceu || undefined },
      evento: {
        tipo: f.tipo,
        data: f.data,
        horario: f.horario || undefined,
        duracaoHoras: f.duracaoHoras,
        convidados: Math.round(Number(f.convidados)),
        cidade: f.cidade.trim(),
        local: f.local.trim() || undefined,
        pacote: f.pacote || "indefinido",
        sabores: f.sabores,
        observacoes: f.observacoes.trim() || undefined,
      },
    };
    const lido = esquemaNovoPedido.safeParse(pedido);
    if (!lido.success) {
      setErroEnvio(lido.error.issues[0]?.message ?? "Confira os campos.");
      return;
    }
    setEnviando(true);
    setErroEnvio("");
    try {
      let id = "";
      if (modo === "demo") {
        id = (await lojaLocal.criar(lido.data, "site")).id;
      } else {
        const r = await fetch("/api/pedidos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...lido.data, site: f.site }) });
        const corpo = (await r.json().catch(() => ({}))) as { id?: string; erro?: string; modo?: string };
        if (r.status === 409 && corpo.modo === "demo") id = (await lojaLocal.criar(lido.data, "site")).id;
        else if (!r.ok) throw new Error(corpo.erro || "Não conseguimos enviar agora.");
        else id = corpo.id ?? "";
      }
      setEnviado({ id, nome: f.nome.trim(), whatsapp: soDigitos(f.whatsapp) });
      setAviso("");
      requestAnimationFrame(() => caixa.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setErroEnvio(err instanceof Error ? err.message : "Não conseguimos enviar agora.");
    } finally {
      setEnviando(false);
    }
  };

  const novoPedido = () => {
    setEnviado(null);
    setEtapa(0);
    setF((a) => ({ ...a, tipo: "", data: "", horario: "", convidados: "", local: "", pacote: "", sabores: [], observacoes: "" }));
  };

  const dias = f.data ? diasAte(f.data, hoje) : null;
  const resumo = useMemo(() => {
    const itens: { icone: LucideIcon; texto: string }[] = [];
    if (!f.tipo && !f.data && !f.convidados) return itens;
    if (f.tipo) itens.push({ icone: ICONES[tipoEvento(f.tipo).icone] ?? PartyPopper, texto: tipoEvento(f.tipo).nome });
    if (f.data) itens.push({ icone: CalendarDays, texto: dataPorExtenso(f.data) + (f.horario ? `, ${f.horario.replace(":", "h")}` : "") });
    if (f.convidados) itens.push({ icone: Users, texto: `${numero(Number(f.convidados) || 0)} convidados` });
    if (f.duracaoHoras) itens.push({ icone: Clock, texto: `${f.duracaoHoras} horas de sorvete` });
    if (f.cidade) itens.push({ icone: MapPin, texto: f.cidade + (f.local ? ` · ${f.local}` : "") });
    return itens;
  }, [f]);

  const faixasRapidas = dados.precos.faixas.length ? dados.precos.faixas : [50, 100, 150, 200];

  return (
    <section id="orcamento" data-tema="blueice" className="relative px-4 py-28 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="rotulo text-blueice" data-revelar="">
            Orçamento
          </p>
          <TituloAnimado linhas={["Reserve", "a sua data."]} className="mt-4 font-display text-[clamp(48px,6.4vw,100px)] leading-[0.9] text-cacau uppercase" />
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-cacau-2" data-revelar="">
            Conte como vai ser a festa. Em pouco tempo a proposta chega no seu WhatsApp, com valor fechado e tudo o que está incluso.
          </p>

          <div className="vidro mt-8 rounded-[28px] p-6" data-revelar="">
            <p className="rotulo text-cacau-3">Seu evento</p>
            {resumo.length ? (
              <ul className="mt-4 grid gap-2.5">
                {resumo.map(({ icone: I, texto }) => (
                  <li key={texto} className="flex items-center gap-3 text-[15px] font-medium text-cacau">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/70">
                      <I className="size-4" />
                    </span>
                    {texto}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[15px] text-cacau-2">Os detalhes aparecem aqui conforme você preenche.</p>
            )}
            {f.sabores.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {f.sabores.map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold text-cacau">
                    <span className="size-3 rounded-full" style={{ background: SABORES.find((x) => x.id === s)?.cor }} />
                    {nomeSabor(s)}
                  </span>
                ))}
              </div>
            )}
          </div>

          <ul className="mt-6 grid gap-2 text-[15px] text-cacau-2" data-revelar="">
            {["Resposta pelo WhatsApp, sem compromisso", "Valor fechado, sem surpresa no dia", "Carrinho, montagem e equipe inclusos"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <CircleCheck className="size-5 text-blueice" />
                {t}
              </li>
            ))}
          </ul>
          {SITE.whatsapp && (
            <a href={linkWhatsapp(SITE.whatsapp, "Oi! Quero um orçamento para o meu evento 🍦")} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cacau underline-offset-4 hover:underline">
              <MessageCircle className="size-4" /> Prefere falar direto? Chame no WhatsApp
            </a>
          )}
        </div>

        <div ref={caixa} className="scroll-mt-28">
          <div className="vidro relative overflow-hidden rounded-[36px] p-6 sm:p-9" data-revelar="">
            {enviado ? (
              <div className="py-6 text-center sm:py-10" role="status">
                <div className="mx-auto grid size-20 place-items-center rounded-full bg-cacau text-creme shadow-xl">
                  <Check className="size-10" strokeWidth={2.6} />
                </div>
                <h3 className="mt-6 font-display text-[clamp(36px,4.4vw,56px)] leading-none text-cacau uppercase">Pedido enviado!</h3>
                <p className="mx-auto mt-4 max-w-md text-[17px] leading-relaxed text-cacau-2">
                  Obrigado, {primeiroNome(enviado.nome)}! Em breve a proposta chega no seu WhatsApp <b className="whitespace-nowrap">{mascaraTelefone(enviado.whatsapp)}</b>.
                </p>
                {modo === "demo" && (
                  <div className="mx-auto mt-8 max-w-md rounded-3xl border border-white/70 bg-white/60 p-5 text-left text-sm leading-relaxed text-cacau">
                    <p className="font-bold">Modo demonstração</p>
                    <p className="mt-1 text-cacau-2">
                      O pedido <b>{enviado.id}</b> ficou salvo neste navegador. Abra o painel para ver a IA calcular o valor e escrever a resposta.
                      {senhaDemo && (
                        <>
                          {" "}
                          Senha: <b>{senhaDemo}</b>
                        </>
                      )}
                    </p>
                    <Link href={`/admin/pedidos/${enviado.id}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-cacau px-4 py-2.5 font-semibold text-creme">
                      Abrir no painel <ArrowRight className="size-4" />
                    </Link>
                  </div>
                )}
                <button type="button" onClick={novoPedido} className="mt-8 text-sm font-semibold text-cacau underline underline-offset-4">
                  Fazer outro pedido
                </button>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (etapa < ETAPAS.length - 1) avancar();
                  else void enviar();
                }}
              >
                {/* progresso */}
                <div className="flex items-center justify-between gap-4">
                  <p className="rotulo text-cacau-3">
                    Etapa {etapa + 1} de {ETAPAS.length}
                  </p>
                  <p className="text-sm font-semibold text-cacau">{ETAPAS[etapa]}</p>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden="true">
                  {ETAPAS.map((_, i) => (
                    <span key={i} className={cn("h-1.5 rounded-full transition-colors duration-500", i <= etapa ? "bg-cacau" : "bg-cacau/12")} />
                  ))}
                </div>

                {aviso && <p className="mt-5 rounded-2xl bg-white/70 px-4 py-3 text-sm font-medium text-cacau">✨ {aviso}</p>}

                <div className="mt-7 min-h-[360px]">
                  {etapa === 0 && (
                    <fieldset>
                      <legend className="font-display text-[clamp(28px,3vw,40px)] leading-none text-cacau uppercase">Qual é a festa?</legend>
                      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {tipos.map((t) => {
                          const I = ICONES[t.icone] ?? PartyPopper;
                          const sel = f.tipo === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              aria-pressed={sel}
                              onClick={() => {
                                muda("tipo", t.id);
                                setTimeout(() => irPara(1), 180);
                              }}
                              className={cn(
                                "flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-300",
                                sel ? "border-cacau bg-cacau text-creme shadow-lg" : "border-white/70 bg-white/55 text-cacau hover:bg-white/85",
                              )}
                            >
                              <span className="grid size-10 place-items-center rounded-xl" style={{ background: sel ? "rgb(255 255 255 / .15)" : t.cor }}>
                                <I className="size-5 text-white" />
                              </span>
                              <span className="text-[15px] leading-tight font-semibold">{t.nome}</span>
                            </button>
                          );
                        })}
                      </div>
                      {erros.tipo && <p className="mt-3 text-sm font-medium text-morango-escuro">{erros.tipo}</p>}
                    </fieldset>
                  )}

                  {etapa === 1 && (
                    <fieldset className="grid gap-5">
                      <legend className="mb-1 font-display text-[clamp(28px,3vw,40px)] leading-none text-cacau uppercase">Quando e onde?</legend>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Campo rotulo="Data do evento" icone={CalendarDays} erro={erros.data}>
                          <input type="date" min={hoje} value={f.data} onChange={(e) => muda("data", e.target.value)} className={entrada} required />
                        </Campo>
                        <Campo rotulo="Horário (opcional)" icone={Clock}>
                          <input type="time" value={f.horario} onChange={(e) => muda("horario", e.target.value)} className={entrada} />
                        </Campo>
                      </div>
                      {dias !== null && dias >= 0 && dias < dados.antecedenciaMinimaDias && (
                        <p className="-mt-2 rounded-2xl bg-white/60 px-4 py-2.5 text-sm text-cacau-2">Data pertinho! A gente confirma a disponibilidade da equipe junto com a proposta.</p>
                      )}
                      <Campo rotulo="Quantos convidados?" icone={Users} erro={erros.convidados}>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Menos 10 convidados"
                            onClick={() => muda("convidados", String(Math.max(10, (Number(f.convidados) || 0) - 10)))}
                            className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/65 text-cacau hover:bg-white"
                          >
                            <Minus className="size-4" />
                          </button>
                          <input
                            inputMode="numeric"
                            placeholder="Ex.: 120"
                            value={f.convidados}
                            onChange={(e) => muda("convidados", soDigitos(e.target.value).slice(0, 5))}
                            className={cn(entrada, "text-center text-lg font-semibold")}
                          />
                          <button
                            type="button"
                            aria-label="Mais 10 convidados"
                            onClick={() => muda("convidados", String((Number(f.convidados) || 0) + 10))}
                            className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/65 text-cacau hover:bg-white"
                          >
                            <Plus className="size-4" />
                          </button>
                        </div>
                      </Campo>
                      <div className="-mt-2 flex flex-wrap gap-1.5">
                        {faixasRapidas.map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => muda("convidados", String(n))}
                            className={cn("rounded-full px-3 py-1.5 text-sm font-semibold transition", Number(f.convidados) === n ? "bg-cacau text-creme" : "bg-white/55 text-cacau-2 hover:bg-white/90")}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                      <Campo rotulo="Quanto tempo de sorvete?" icone={Clock}>
                        <div className="grid grid-cols-5 gap-1.5">
                          {DURACOES.map((h) => (
                            <button
                              key={h}
                              type="button"
                              onClick={() => muda("duracaoHoras", h)}
                              className={cn("h-12 rounded-2xl text-[15px] font-semibold transition", f.duracaoHoras === h ? "bg-cacau text-creme" : "bg-white/55 text-cacau hover:bg-white/90")}
                            >
                              {h}h
                            </button>
                          ))}
                        </div>
                      </Campo>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Campo rotulo="Cidade" icone={MapPin} erro={erros.cidade}>
                          <input list="sr-cidades" value={f.cidade} onChange={(e) => muda("cidade", e.target.value)} className={entrada} autoComplete="address-level2" />
                          <datalist id="sr-cidades">
                            {dados.cidades.map((c) => (
                              <option key={c} value={c} />
                            ))}
                          </datalist>
                        </Campo>
                        <Campo rotulo="Local (opcional)" icone={MapPin} dica="Salão, chácara, bairro…">
                          <input value={f.local} onChange={(e) => muda("local", e.target.value)} className={entrada} placeholder="Ex.: Espaço Jardins" />
                        </Campo>
                      </div>
                    </fieldset>
                  )}

                  {etapa === 2 && (
                    <fieldset className="grid gap-6">
                      <legend className="mb-1 font-display text-[clamp(28px,3vw,40px)] leading-none text-cacau uppercase">Do seu jeito</legend>
                      <div>
                        <p className="text-sm font-semibold text-cacau">Pacote</p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          {[...dados.pacotes, { id: "indefinido", nome: "Ainda não sei" }].map((p) => {
                            const sel = (f.pacote || "indefinido") === p.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                aria-pressed={sel}
                                onClick={() => muda("pacote", p.id)}
                                className={cn(
                                  "flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-[15px] font-semibold transition",
                                  sel ? "border-cacau bg-cacau text-creme" : "border-white/70 bg-white/55 text-cacau hover:bg-white/85",
                                )}
                              >
                                {p.nome}
                                {p.id === dados.pacotePadrao && !sel && <span className="text-xs font-medium opacity-60">recomendado</span>}
                                {sel && <Check className="size-4" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-cacau">Sabores que você quer (pode marcar vários)</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {SABORES.map((s) => {
                            const sel = f.sabores.includes(s.id);
                            return (
                              <button
                                key={s.id}
                                type="button"
                                aria-pressed={sel}
                                onClick={() => muda("sabores", sel ? f.sabores.filter((x) => x !== s.id) : [...f.sabores, s.id])}
                                className={cn(
                                  "inline-flex items-center gap-2 rounded-full border py-2 pr-4 pl-2 text-sm font-semibold transition",
                                  sel ? "border-cacau bg-cacau text-creme" : "border-white/70 bg-white/55 text-cacau hover:bg-white/85",
                                )}
                              >
                                <span className="grid size-6 place-items-center rounded-full" style={{ background: s.cor }}>
                                  {sel && <Check className="size-3.5 text-white" strokeWidth={3} />}
                                </span>
                                {s.nome}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <Campo rotulo="Observações (opcional)" dica="Tema da festa, decoração, se vai ser ao ar livre, dúvidas…">
                        <textarea
                          value={f.observacoes}
                          onChange={(e) => muda("observacoes", e.target.value.slice(0, 1000))}
                          rows={4}
                          className={cn(entrada, "h-auto py-3")}
                          placeholder="Ex.: a festa é ao ar livre e o tema é rosa e dourado"
                        />
                      </Campo>
                    </fieldset>
                  )}

                  {etapa === 3 && (
                    <fieldset className="grid gap-5">
                      <legend className="mb-1 font-display text-[clamp(28px,3vw,40px)] leading-none text-cacau uppercase">Pra quem enviamos?</legend>
                      <Campo rotulo="Seu nome" erro={erros.nome}>
                        <input value={f.nome} onChange={(e) => muda("nome", e.target.value)} className={entrada} autoComplete="name" placeholder="Nome e sobrenome" />
                      </Campo>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Campo rotulo="WhatsApp" erro={erros.whatsapp} dica="A proposta chega por aqui">
                          <input
                            value={f.whatsapp}
                            onChange={(e) => muda("whatsapp", mascaraTelefone(e.target.value))}
                            className={entrada}
                            inputMode="tel"
                            autoComplete="tel-national"
                            placeholder="(62) 99999-9999"
                          />
                        </Campo>
                        <Campo rotulo="E-mail (opcional)" erro={erros.email}>
                          <input value={f.email} onChange={(e) => muda("email", e.target.value)} className={entrada} type="email" autoComplete="email" placeholder="voce@email.com" />
                        </Campo>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-cacau">Como conheceu a gente? (opcional)</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {COMO_CONHECEU.map((c) => (
                            <button
                              key={c}
                              type="button"
                              aria-pressed={f.comoConheceu === c}
                              onClick={() => muda("comoConheceu", f.comoConheceu === c ? "" : c)}
                              className={cn("rounded-full px-3.5 py-2 text-sm font-medium transition", f.comoConheceu === c ? "bg-cacau text-creme" : "bg-white/55 text-cacau hover:bg-white/90")}
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                      </div>
                      {/* armadilha para robôs (escondida de pessoas) */}
                      <input
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        className="absolute -left-[9999px] h-0 w-0 opacity-0"
                        name="site"
                        value={f.site}
                        onChange={(e) => muda("site", e.target.value)}
                      />
                    </fieldset>
                  )}
                </div>

                {erroEnvio && <p className="mt-4 rounded-2xl bg-morango-claro/60 px-4 py-3 text-sm font-medium text-morango-escuro">{erroEnvio}</p>}

                <div className="mt-8 flex items-center justify-between gap-3">
                  {etapa > 0 ? (
                    <button type="button" onClick={() => irPara(etapa - 1)} className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-[15px] font-semibold text-cacau hover:bg-white/50">
                      <ArrowLeft className="size-4" /> Voltar
                    </button>
                  ) : (
                    <span />
                  )}
                  {etapa < ETAPAS.length - 1 ? (
                    <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-cacau px-6 py-3.5 text-[15px] font-semibold text-creme shadow-lg transition hover:bg-cacau/90">
                      Continuar <ArrowRight className="size-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={enviando}
                      className="botao-liquido inline-flex items-center gap-2.5 rounded-full px-7 py-4 text-[15px] font-bold text-white shadow-[0_18px_40px_-12px_rgb(255_61_127/0.8)] disabled:opacity-70"
                    >
                      {enviando ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                      Receber minha proposta
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
