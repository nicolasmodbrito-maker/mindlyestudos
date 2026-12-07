import { ArrowRight, BookOpen } from 'lucide-react'
import { Bow, WhatsAppIcon } from '@/components/brand/icons'
import { Button } from '@/components/ui/button'
import { STORE } from '@/data/store-info'
import { GREETING, waLink } from '@/lib/whatsapp'

export function FinalCta() {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div
        className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2.2rem] px-6 py-16 text-center sm:px-10 sm:py-24"
        style={{ background: 'radial-gradient(90% 120% at 50% 0%, #c8955a 0%, #a9743f 38%, #6b4a38 100%)' }}
      >
        <div className="paper-grain pointer-events-none absolute inset-0 -z-10 opacity-80 mix-blend-multiply" />
        {/* wood grain, very faint */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-[.13]"
          style={{ backgroundImage: 'repeating-linear-gradient(176deg, rgba(43,27,20,.9) 0 1px, transparent 1px 7px, rgba(43,27,20,.6) 7px 8px, transparent 8px 19px)' }}
        />
        <Bow width={88} height={50} className="mx-auto drop-shadow-[0_6px_10px_rgba(43,27,20,.35)]" />
        <h2 className="font-display-soft mx-auto mt-6 max-w-[18ch] text-[2.3rem] font-semibold leading-[1.05] tracking-[-0.02em] text-cream sm:text-[3.4rem]">
          Tem alguém para acordar com carinho?
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[1.02rem] leading-relaxed text-cream/85">{STORE.slogan} Monte a cesta agora e deixe a surpresa com a gente.</p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button variant="cream" size="xl" asChild>
            <a href="#catalogo">
              Montar minha cesta
              <ArrowRight className="size-4" />
            </a>
          </Button>
          <Button variant="whatsapp" size="xl" asChild>
            <a href={waLink(GREETING)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={20} />
              Chamar no WhatsApp
            </a>
          </Button>
        </div>
        <a href={STORE.catalogUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cream/85 underline-offset-4 hover:text-cream hover:underline">
          <BookOpen className="size-4" />
          Abrir o catálogo no WhatsApp
        </a>
      </div>
    </section>
  )
}
