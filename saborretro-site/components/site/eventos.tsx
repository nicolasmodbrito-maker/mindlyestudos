"use client";

import Image from "next/image";
import { ArrowRight, Baby, Briefcase, Cake, GraduationCap, Heart, PartyPopper, Sparkles, type LucideIcon } from "lucide-react";
import { TIPOS_EVENTO } from "@/lib/site";
import { preencherOrcamento } from "@/lib/cliente/pagina";
import { useDadosPublicos } from "@/lib/cliente/publico";
import type { ModoDados } from "@/lib/cliente/loja";
import type { DadosPublicos } from "@/lib/publico";
import { TituloAnimado } from "./efeitos";

const ICONES: Record<string, LucideIcon> = {
  heart: Heart,
  cake: Cake,
  sparkles: Sparkles,
  briefcase: Briefcase,
  baby: Baby,
  graduation: GraduationCap,
  party: PartyPopper,
};

const TEXTOS: Record<string, string> = {
  casamento: "O momento doce da festa: os noivos amam, os convidados fazem fila e as fotos ficam lindas.",
  infantil: "A fila mais animada do aniversário. Criança ama, e os adultos voltam para repetir.",
  quinze: "Um carrinho cheio de charme para a noite da debutante, combinando com a decoração.",
  corporativo: "Confraternizações, ações para clientes, feiras e endomarketing com sorvete na hora.",
  cha: "Chá de bebê ou revelação com sorvete colorido e um cenário pronto para fotos.",
  formatura: "Para comemorar a conquista com um toque retrô e refrescante entre amigos e família.",
  outro: "Bodas, batizados, festas juninas, inaugurações… Se tem comemoração, tem sorvete.",
};

/** Seção escura (uva) com cartões de vidro: um para cada tipo de evento. */
export function SecaoEventos({ inicial, modo }: { inicial: DadosPublicos; modo: ModoDados }) {
  const { eventosAtendidos } = useDadosPublicos(inicial, modo);
  const tipos = TIPOS_EVENTO.filter((t) => eventosAtendidos[t.id] !== false);
  return (
    <section id="eventos" data-tema="uva" className="relative overflow-hidden px-4 py-28 text-white sm:px-8">
      {/* casquinhas desfocadas atrás do vidro */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute top-[12%] -left-10 h-[46vh] w-[15vh] -rotate-12 opacity-80 blur-[2px]">
          <Image src="/img/cone-morango-p.webp" alt="" fill sizes="15vh" className="object-contain" />
        </div>
        <div className="absolute -right-6 bottom-[8%] h-[52vh] w-[17vh] rotate-[14deg] opacity-80 blur-[2px]">
          <Image src="/img/cone-maracuja-p.webp" alt="" fill sizes="17vh" className="object-contain" />
        </div>
        <div className="absolute top-[46%] left-[38%] h-[40vh] w-[13vh] rotate-6 opacity-60 blur-[6px]">
          <Image src="/img/cone-uva-p.webp" alt="" fill sizes="13vh" className="object-contain" />
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <p className="rotulo text-uva-claro" data-revelar="">
            Eventos
          </p>
          <TituloAnimado linhas={["Combina com", "qualquer comemoração."]} className="mt-4 font-display text-[clamp(42px,6vw,92px)] leading-[0.92] uppercase" />
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/75" data-revelar="">
            Escolha o tipo da sua festa e receba uma proposta pensada para ela. Atendemos {tipos.length > 5 ? "todo tipo de evento" : "eventos"} com a mesma
            dedicação.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tipos.map((t, i) => {
            const Icone = ICONES[t.icone] ?? PartyPopper;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => preencherOrcamento({ tipo: t.id })}
                className="group vidro-escuro relative flex flex-col items-start rounded-[28px] p-6 text-left transition duration-500 hover:-translate-y-1 hover:bg-white/15"
                data-revelar=""
                style={{ ["--atraso" as string]: (i % 3) * 90 }}
              >
                <span className="grid size-14 place-items-center rounded-2xl shadow-lg" style={{ background: t.cor }}>
                  <Icone className="size-7 text-white" strokeWidth={1.8} />
                </span>
                <h3 className="mt-6 font-display text-[28px] leading-none tracking-wide uppercase">{t.nome}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-white/72">{TEXTOS[t.id]}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/90">
                  Pedir orçamento
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
