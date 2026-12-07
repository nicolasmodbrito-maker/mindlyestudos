import charmUrl from '@/assets/charm-heart.svg'
import { WhatsAppIcon, StarIcon } from '@/components/brand/icons'
import { Wordmark } from '@/components/brand/logo'
import { PendulumWipeHero } from '@/components/ui/pendulum-wipe-hero'
import { STORE } from '@/data/store-info'
import { GREETING, waLink } from '@/lib/whatsapp'
import { cartCount, useCart } from '@/store/cart'
import { useUi } from '@/store/ui'

const QUESTIONS = ['ACORDE QUEM\nVOCÊ AMA', 'ESQUECEU\nA DATA?', 'SAUDADE\nAPERTOU?']
const ANSWERS = ['DE UM JEITO\nESPECIAL.', 'A GENTE\nATENDE 24H.', 'MANDE UM\nABRAÇO.']

export const NAV_LINKS = [
  { label: 'Catálogo', href: '#catalogo' },
  { label: 'Cartões', href: '#cartoes' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Entrega', href: '#entrega' },
  { label: 'Dúvidas', href: '#duvidas' },
]

export function Hero() {
  const count = useCart((s) => cartCount(s.lines))
  const setOpen = useCart((s) => s.setOpen)
  const setSearch = useUi((s) => s.setSearch)

  return (
    <section id="top" aria-label="Doce Amor">
      <PendulumWipeHero
        height="max(100svh, 600px)"
        brand={<Wordmark tone="current" className="text-[19px] sm:text-[21px]" />}
        brandHref="#top"
        links={NAV_LINKS}
        questions={QUESTIONS}
        answers={ANSWERS}
        tagline={
          <>
            Cestas de café da manhã, box de luxo e presentes personalizados, entregues com carinho em Goiânia e Águas Lindas.
          </>
        }
        badges={[
          <>
            <StarIcon className="text-caramel" />
            {STORE.rating.value} no Google
          </>,
          <>
            <span className="relative inline-flex size-2">
              <span className="absolute inset-0 animate-pulse-ring rounded-full bg-whatsapp" />
              <span className="relative size-2 rounded-full bg-whatsapp" />
            </span>
            Aberto 24 horas
          </>,
        ]}
        cta={{ label: 'Ver catálogo', href: '#catalogo' }}
        secondaryCta={{ label: 'WhatsApp', href: waLink(GREETING), icon: <WhatsAppIcon size={18} />, external: true }}
        tool={{ label: 'WhatsApp', href: waLink(GREETING), icon: <WhatsAppIcon size={19} />, external: true }}
        bagCount={count}
        onBag={() => setOpen(true)}
        onSearch={() => setSearch(true)}
        charm={charmUrl}
        colors={{ ink: '#2b1b14', bone: '#f8efe3', rope: '#c49a5c', accent: '#e5bd6c' }}
        fonts={{
          display: "'Fraunces Variable', Georgia, serif",
          displayWeight: 760,
          ui: "'Plus Jakarta Sans Variable', ui-sans-serif, system-ui, sans-serif",
        }}
        labels={{ charm: 'Balance o coração dourado para virar a página' }}
      />
    </section>
  )
}
