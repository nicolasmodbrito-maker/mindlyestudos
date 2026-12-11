import { Fragment } from "react";
import { LETREIRO } from "@/lib/site";
import { cn } from "@/lib/cn";

function Estrela() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true">
      <path d="M12 1.5l2.6 7.9L22.5 12l-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" fill="currentColor" />
    </svg>
  );
}

function Trilho({ itens }: { itens: readonly string[] }) {
  return (
    <div className="letreiro__trilho" aria-hidden="true">
      {itens.map((t, i) => (
        <Fragment key={i}>
          <span className="font-display text-[clamp(28px,4.4vw,64px)] leading-none tracking-wide whitespace-nowrap uppercase">{t}</span>
          <Estrela />
        </Fragment>
      ))}
    </div>
  );
}

const SEGUNDA = ["Servido na hora", "Carrinho retrô", "Sorvete à vontade", "Equipe inclusa", "Foto garantida"];

/** Duas faixas cruzadas com o letreiro em movimento. */
export function Letreiro() {
  return (
    <div className="relative z-10 overflow-hidden py-12" role="marquee" aria-label={LETREIRO.join(", ")}>
      <div className="letreiro letreiro--volta absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[2.6deg] bg-neon py-3 text-white" style={{ ["--vel" as string]: "52s" }}>
        <Trilho itens={SEGUNDA} />
        <Trilho itens={SEGUNDA} />
      </div>
      <div className={cn("letreiro relative -mx-[5%] -rotate-2 bg-cacau py-4 text-creme shadow-[0_20px_50px_-20px_rgb(0_0_0/0.6)]")} style={{ ["--vel" as string]: "42s" }}>
        <Trilho itens={LETREIRO} />
        <Trilho itens={LETREIRO} />
      </div>
    </div>
  );
}
