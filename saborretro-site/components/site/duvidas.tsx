import { ChevronDown } from "lucide-react";
import { PERGUNTAS } from "@/lib/site";
import { TituloAnimado } from "./efeitos";

/** Perguntas frequentes: simples e rápidas (sem efeito pesado). */
export function SecaoDuvidas() {
  return (
    <section id="duvidas" data-tema="limao" className="relative px-4 py-28 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <div>
          <p className="rotulo text-[#5b7d14]" data-revelar="">
            Dúvidas
          </p>
          <TituloAnimado linhas={["Perguntas", "frequentes."]} className="mt-4 font-display text-[clamp(42px,5.4vw,84px)] leading-[0.92] text-cacau uppercase" />
          <p className="mt-5 max-w-sm text-[17px] leading-relaxed text-cacau-2" data-revelar="">
            Não achou o que procurava? Escreva no campo de observações do orçamento que a gente responde junto com a proposta.
          </p>
        </div>
        <div className="grid gap-3">
          {PERGUNTAS.map((q, i) => (
            <details key={q.p} className="group vidro rounded-3xl px-6 py-1 open:pb-4" data-revelar="" style={{ ["--atraso" as string]: i * 60 }}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold text-cacau [&::-webkit-details-marker]:hidden">
                {q.p}
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/70 transition-transform duration-300 group-open:rotate-180">
                  <ChevronDown className="size-4" />
                </span>
              </summary>
              <p className="pr-10 text-[15.5px] leading-relaxed text-cacau-2">{q.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
