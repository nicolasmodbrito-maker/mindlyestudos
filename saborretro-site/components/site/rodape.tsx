import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE, linkWhatsapp } from "@/lib/site";
import { telefoneBR } from "@/lib/formatar";

export function Rodape() {
  const ano = new Date().getFullYear();
  return (
    <footer data-tema="cacau" className="relative overflow-hidden px-4 pt-28 pb-10 text-creme sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="rotulo text-creme/60" data-revelar="">
            Bora adoçar a sua festa?
          </p>
          <p className="texto-neon mt-4 font-script text-[clamp(80px,15vw,220px)] leading-[0.9]" data-revelar="zoom">
            {SITE.marca}
          </p>
          <p className="mx-auto mt-6 max-w-lg text-[17px] leading-relaxed text-creme/75" data-revelar="">
            {SITE.slogan} em {SITE.cidade}. Peça o orçamento e receba a proposta no WhatsApp.
          </p>
          <a
            href="#orcamento"
            className="botao-liquido mt-9 inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-base font-bold text-white shadow-[0_18px_50px_-12px_rgb(255_61_127/0.9)]"
            data-revelar=""
          >
            Reservar minha data <ArrowRight className="size-4" />
          </a>
        </div>

        <div className="mt-24 grid gap-8 border-t border-white/10 pt-10 text-sm text-creme/70 sm:grid-cols-3">
          <div>
            <p className="font-script text-3xl text-creme">{SITE.marca}</p>
            <p className="mt-2 max-w-xs leading-relaxed">{SITE.descricao}</p>
          </div>
          <nav className="grid content-start gap-2" aria-label="Rodapé">
            <a href="#carrinho" className="hover:text-creme">O carrinho</a>
            <a href="#como-funciona" className="hover:text-creme">Como funciona</a>
            <a href="#eventos" className="hover:text-creme">Eventos</a>
            <a href="#pacotes" className="hover:text-creme">Pacotes</a>
            <a href="#duvidas" className="hover:text-creme">Dúvidas</a>
          </nav>
          <div className="grid content-start gap-2">
            <p className="font-semibold text-creme">Atendimento</p>
            <p>{SITE.cidade}</p>
            {SITE.whatsapp && (
              <a href={linkWhatsapp(SITE.whatsapp)} className="hover:text-creme">
                WhatsApp {telefoneBR(SITE.whatsapp)}
              </a>
            )}
            {SITE.instagram && (
              <a href={SITE.instagram} className="hover:text-creme" target="_blank" rel="noreferrer">
                Instagram {SITE.instagramArroba}
              </a>
            )}
            {SITE.email && (
              <a href={`mailto:${SITE.email}`} className="hover:text-creme">
                {SITE.email}
              </a>
            )}
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 text-xs text-creme/45">
          <p>
            © {ano} {SITE.marca}. Todos os direitos reservados.
          </p>
          <Link href="/admin" className="rounded-full border border-white/15 px-3 py-1.5 hover:border-white/30 hover:text-creme/80">
            Área do dono
          </Link>
        </div>
      </div>
    </footer>
  );
}
