"use client";

import ReadingMorphCard, { type ReadingStat } from "@/components/ui/reading-morph-card";
import type { ModoDados } from "@/lib/cliente/loja";
import { useDadosPublicos } from "@/lib/cliente/publico";
import type { DadosPublicos } from "@/lib/publico";
import { SABORES, SITE } from "@/lib/site";
import { TituloAnimado } from "./efeitos";

/** Ícone do Instagram (contorno simples, como o glifo oficial). */
export function IconeInstagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

const CENAS = [
  { src: "/img/insta/cena-carrinho-noite.webp", alt: "O carrinho Sabor Retrô com guarda-sol, bicicleta e o neon aceso" },
  { src: "/img/insta/cena-casquinhas.webp", alt: "Quatro casquinhas de sorvete expresso: morango, baunilha, uva e maracujá" },
  { src: "/img/insta/cena-morango.webp", alt: "Casquinha de sorvete de morango" },
  { src: "/img/insta/cena-carrinho-dia.webp", alt: "O carrinho montado, com os seis sabores e a máquina de sorvete expresso" },
  { src: "/img/insta/cena-uva-maracuja.webp", alt: "Casquinhas de uva e de maracujá" },
];

/** Seção do Instagram com o cartão que se transforma (componente do 21st adaptado). */
export function SecaoInstagram({ inicial, modo }: { inicial: DadosPublicos; modo: ModoDados }) {
  const dados = useDadosPublicos(inicial, modo);
  if (!SITE.instagram) return null;

  const stats: ReadingStat[] = [
    { value: String(SABORES.length), label: "Sabores" },
    { value: `${dados.horasIncluidas} h`, label: "De festa" },
    { value: "À vontade", label: "Casquinhas" },
    { value: "Neon", label: "Aceso", restOnly: true },
  ];

  return (
    <section id="instagram" data-tema="morango" className="relative overflow-hidden px-4 py-28 sm:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div>
          <p className="rotulo inline-flex items-center gap-2 text-morango-escuro" data-revelar="">
            <IconeInstagram className="size-4" /> No Instagram
          </p>
          <TituloAnimado
            linhas={["Cada festa", "vira história", "por lá."]}
            className="mt-4 font-display text-[clamp(42px,5.4vw,84px)] leading-[0.92] text-cacau uppercase"
          />
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-cacau-2" data-revelar="">
            Bastidores, sabores da vez e as festas por onde o carrinho passou. Siga <strong className="font-semibold text-cacau">{SITE.instagramArroba}</strong>{" "}
            e marque a gente quando o sorvete chegar na sua festa.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3" data-revelar="">
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="botao-liquido inline-flex items-center gap-2.5 rounded-full px-7 py-4 text-[15px] font-bold text-white shadow-[0_18px_40px_-12px_rgb(255_61_127/0.8)]"
            >
              <IconeInstagram className="size-5" /> Seguir {SITE.instagramArroba}
            </a>
            <span className="hidden text-sm text-cacau-2 pointer-fine:inline">Passe o mouse no cartão para ver mais fotos →</span>
            <span className="text-sm text-cacau-2 pointer-fine:hidden">Toque no cartão para ver mais fotos</span>
          </div>
        </div>

        <div className="flex min-w-0 justify-center lg:justify-end" data-revelar="direita">
          <ReadingMorphCard
            title={SITE.marca}
            author={SITE.instagramArroba}
            synopsis={`${SITE.slogan}. Sorvete expresso servido na hora, num carrinho com bicicleta, guarda-sol e neon.`}
            stats={stats}
            scenes={CENAS}
            resumeLabel="Ver no Instagram"
            onResume={() => window.open(SITE.instagram, "_blank", "noopener,noreferrer")}
            width="460px"
            height="min(544px, 82svh)"
          />
        </div>
      </div>
    </section>
  );
}
