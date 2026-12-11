"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import type { DadosPublicos } from "@/lib/publico";
import { numero } from "@/lib/formatar";
import { preencherOrcamento } from "@/lib/cliente/pagina";
import { useDadosPublicos } from "@/lib/cliente/publico";
import type { ModoDados } from "@/lib/cliente/loja";
import { cn } from "@/lib/cn";
import { TituloAnimado } from "./efeitos";

/** Número que gira como um odômetro quando muda. */
function Odometro({ valor }: { valor: number }) {
  const texto = numero(valor);
  const chars = texto.split("");
  return (
    <span className="odometro" aria-label={texto}>
      {chars.map((c, i) => {
        const chave = chars.length - i; // ancorado pela direita
        if (!/\d/.test(c))
          return (
            <span key={`s${chave}`} aria-hidden="true">
              {c}
            </span>
          );
        return (
          <span key={`d${chave}`} className="odometro__coluna" style={{ transform: `translateY(-${Number(c)}em)`, ["--i" as string]: i }} aria-hidden="true">
            {Array.from({ length: 10 }, (_, d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        );
      })}
    </span>
  );
}

export function SecaoPacotes({ inicial, modo }: { inicial: DadosPublicos; modo: ModoDados }) {
  const dados = useDadosPublicos(inicial, modo);
  const { precos } = dados;
  const faixas = precos.faixas;
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const faixa = escolhida && faixas.includes(escolhida) ? escolhida : (faixas.find((f) => f >= 100) ?? faixas[Math.floor(faixas.length / 2)]);

  return (
    <section id="pacotes" data-tema="maracuja" className="relative overflow-hidden px-4 py-28 sm:px-8">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute top-[20%] left-[8%] size-[38vmax] rounded-full bg-[#ff9db1] opacity-50 blur-3xl" />
        <div className="absolute right-[4%] bottom-[6%] size-[34vmax] rounded-full bg-[#ffc24f] opacity-60 blur-3xl" />
        <div className="absolute top-[30%] left-[30%] h-[60vh] w-[19vh] -rotate-[18deg] opacity-90">
          <Image src="/img/cone-morango-p.webp" alt="" fill sizes="19vh" className="object-contain" />
        </div>
        <div className="absolute top-[36%] right-[24%] h-[58vh] w-[18vh] rotate-[16deg] opacity-90">
          <Image src="/img/cone-maracuja-p.webp" alt="" fill sizes="18vh" className="object-contain" />
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="text-center">
          <p className="rotulo text-madeira-2" data-revelar="">
            Pacotes
          </p>
          <TituloAnimado linhas={["Escolha o tamanho", "da sua festa."]} className="mt-4 font-display text-[clamp(42px,6vw,92px)] leading-[0.92] text-cacau uppercase" />
          <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-cacau-2" data-revelar="">
            Todos com sorvete à vontade durante {dados.horasIncluidas} horas, carrinho montado e equipe servindo. Escolha quantos convidados:
          </p>
        </div>

        {precos.mostrar && faixas.length > 1 && (
          <div className="mt-10 flex justify-center" data-revelar="">
            <div role="radiogroup" aria-label="Quantidade de convidados" className="vidro flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5">
              {faixas.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={f === faixa}
                  onClick={() => setEscolhida(f)}
                  className={cn(
                    "rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-300 sm:px-5",
                    f === faixa ? "bg-cacau text-creme shadow-lg" : "text-cacau-2 hover:bg-white/50",
                  )}
                >
                  até {f}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {precos.pacotes.map((p, i) => {
            const destaque = p.id === dados.pacotePadrao;
            const preco = p.precos[String(faixa)] ?? 0;
            return (
              <article
                key={p.id}
                className={cn(
                  "vidro relative flex flex-col rounded-[32px] p-7 text-cacau transition-transform duration-500 sm:p-8",
                  destaque && "ring-2 ring-cacau/80",
                )}
                data-revelar=""
                style={{ ["--atraso" as string]: i * 110 }}
              >
                {destaque && (
                  <span className="absolute -top-3.5 left-8 rounded-full bg-cacau px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-creme uppercase">
                    Recomendado
                  </span>
                )}
                <h3 className="font-display text-[34px] leading-none tracking-wide uppercase">{p.nome}</h3>
                <p className="mt-2 min-h-[3em] text-[15px] leading-snug text-cacau-2">{p.descricao}</p>
                <div className="mt-6 border-t border-cacau/10 pt-6">
                  {precos.mostrar && preco > 0 ? (
                    <>
                      <p className="text-xs font-semibold tracking-[0.14em] text-cacau-3 uppercase">a partir de</p>
                      <p className="mt-1 flex items-baseline gap-1.5 font-display text-[54px] leading-none">
                        <span className="text-[26px]">R$</span>
                        <Odometro valor={preco} />
                      </p>
                      <p className="mt-2 text-sm text-cacau-2">
                        para até {faixa} convidados · {dados.horasIncluidas} horas
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-[40px] leading-none uppercase">Sob consulta</p>
                      <p className="mt-2 text-sm text-cacau-2">Peça o orçamento e receba o valor certinho no WhatsApp.</p>
                    </>
                  )}
                </div>
                <ul className="mt-6 grid gap-2.5 text-[15px]">
                  {p.inclui.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-cacau text-creme">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => preencherOrcamento({ pacote: p.id, convidados: precos.mostrar ? faixa : undefined })}
                  className={cn(
                    "mt-8 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[15px] font-semibold transition",
                    destaque ? "bg-cacau text-creme hover:bg-cacau/90" : "bg-white/70 text-cacau hover:bg-white",
                  )}
                >
                  Quero o {p.nome}
                  <ArrowRight className="size-4" />
                </button>
              </article>
            );
          })}
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-cacau-2" data-revelar="">
          {precos.mostrar
            ? `Valores de referência para eventos em ${dados.precos.cidadeBase}. Tipo de festa, dia da semana, local e duração podem alterar o valor final, que chega certinho na sua proposta.`
            : "Cada festa é única: o valor depende do tipo de evento, da data, do local e da duração."}
        </p>
      </div>
    </section>
  );
}
