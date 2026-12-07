import { ArrowRight, Clock3, MapPin, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/icons'
import { Button } from '@/components/ui/button'
import GlyphPortal from '@/components/ui/glyph-portal'
import { PRODUCTS } from '@/data/catalog'
import { STORE } from '@/data/store-info'
import { GREETING, waLink } from '@/lib/whatsapp'

const FONT_TEST = '900 100px "Fraunces Variable"'
const WORD = 'AMOR'

// Photos that live inside the letters, then fill the screen.
const MOSAIC = ['cafe-especial-flor', 'love', 'cesta-familia', 'fofura-pink', 'cafe-feliz-aniversario', 'envelope-do-amor', 'cafe-delicia-decorada', 'te-amo', 'caixote-happy-hour']
  .map((id) => PRODUCTS.find((p) => p.id === id))
  .filter((p) => p != null)

/** The portal measures the real letters, so it mounts once the display face is ready. */
function useFontReady() {
  const [ready, setReady] = useState(() => {
    try {
      return document.fonts.check(FONT_TEST, WORD)
    } catch {
      return true
    }
  })
  useEffect(() => {
    if (ready) return
    let alive = true
    const done = () => alive && setReady(true)
    document.fonts.load(FONT_TEST, WORD).then(done, done)
    const t = window.setTimeout(done, 3500)
    return () => {
      alive = false
      window.clearTimeout(t)
    }
  }, [ready])
  return ready
}

function Mosaic() {
  return (
    <div className="absolute inset-0" style={{ transform: 'scale(var(--gp-field-scale, 1))' }}>
      <div className="grid h-full w-full grid-cols-2 grid-rows-3 sm:grid-cols-3">
        {MOSAIC.map((p, i) => (
          <img
            key={p.id}
            src={p.image.src}
            srcSet={p.image.srcSet}
            sizes="(min-width: 640px) 34vw, 50vw"
            alt=""
            loading="lazy"
            decoding="async"
            className={i >= 6 ? 'hidden h-full w-full object-cover sm:block' : 'h-full w-full object-cover'}
          />
        ))}
      </div>
      {/* Warm wash in the letters, then a deep cocoa veil as the story appears. */}
      <div className="absolute inset-0 bg-[#3a2418] mix-blend-multiply" style={{ opacity: 0.18 }} />
      <div className="absolute inset-0 bg-espresso" style={{ opacity: 'calc(var(--gp-reveal, 0) * 0.86)' }} />
      <div
        className="absolute inset-0"
        style={{
          opacity: 'var(--gp-reveal, 0)',
          background: 'radial-gradient(70% 60% at 20% 20%, rgba(229,189,108,.16), transparent 70%), radial-gradient(60% 50% at 90% 90%, rgba(169,116,63,.28), transparent 70%)',
        }}
      />
    </div>
  )
}

function Front() {
  return (
    <div className="absolute inset-x-0 px-6 text-center" style={{ top: 'max(5.5rem, calc(var(--gp-word-top, 30%) - 6.25rem))' }}>
      <p className="eyebrow">Sobre a Doce Amor</p>
      <p className="font-display-soft mt-3 text-[1.45rem] italic leading-tight text-cocoa sm:text-[1.9rem]">Cada cesta é montada com</p>
    </div>
  )
}

function Story() {
  const stats = [
    { icon: <Star className="size-4" />, value: `${STORE.rating.value}`, label: `no Google · ${STORE.rating.count} avaliações` },
    { icon: <Clock3 className="size-4" />, value: '24h', label: 'atendimento todos os dias' },
    { icon: <InstagramIcon size={16} />, value: STORE.instagram.followers, label: 'seguidores no Instagram' },
    { icon: <MapPin className="size-4" />, value: '2 cidades', label: 'Goiânia e Águas Lindas' },
  ]
  return (
    <div className="mx-auto w-full max-w-5xl py-10 font-sans">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-honey">Sobre a Doce Amor</p>
      <h2 className="font-display-soft mt-4 max-w-[16ch] text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.025em] text-cream sm:text-[3.6rem] lg:text-[4.2rem]">
        Acorde quem você ama, <span className="italic text-honey">de um jeito especial.</span>
      </h2>
      <div className="mt-7 grid gap-6 text-[1.02rem] leading-relaxed text-cream/80 md:grid-cols-2 md:gap-10">
        <p>
          A Doce Amor é uma loja de cestas de café da manhã e presentes em Goiânia. Cada caixa é pensada como uma surpresa: itens escolhidos com cuidado, laço bem dado e um cartão com as palavras de quem envia.
        </p>
        <p>
          Do café caprichado no caixote de madeira ao box de luxo com balões e pelúcia, a ideia é sempre a mesma: fazer alguém abrir a porta e sorrir. E como carinho não tem hora, o atendimento é 24 horas.
        </p>
      </div>
      <dl className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-cream/12 bg-cream/[0.06] p-4 backdrop-blur-sm">
            <dt className="sr-only">{s.label}</dt>
            <dd>
              <span className="flex size-8 items-center justify-center rounded-full bg-honey/12 text-honey">{s.icon}</span>
              <span className="font-display-soft mt-3 block whitespace-nowrap text-[1.55rem] font-semibold leading-none text-cream sm:text-[1.75rem]">{s.value}</span>
              <span className="mt-2 block text-[12.5px] leading-snug text-cream/65">{s.label}</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Button variant="gold" size="lg" asChild>
          <a href="#catalogo">
            Escolher uma cesta
            <ArrowRight className="size-4" />
          </a>
        </Button>
        <Button variant="outline" size="lg" className="border-cream/25 bg-transparent text-cream hover:border-cream/45 hover:bg-cream/10" asChild>
          <a href={waLink(GREETING)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={18} />
            Conversar no WhatsApp
          </a>
        </Button>
      </div>
    </div>
  )
}

/**
 * "Sobre" — the Glyph Portal from the base: the word AMOR, filled with the
 * shop's own baskets; scrolling flies the camera into a letter and the story
 * opens on the other side.
 */
export function AboutPortal() {
  const fontReady = useFontReady()
  return (
    <div id="sobre" className="relative">
      {fontReady ? (
        <GlyphPortal
          className="da-portal"
          word={WORD}
          fontFamily='"Fraunces Variable"'
          fontWeight={900}
          scrollLength={2.3}
          enterLabel="Ler a história"
          hint="Role a página para entrar no AMOR."
          labels={{
            choices: 'Escolha por qual letra entrar',
            letter: (char, pos, total) => `Entrar pela letra ${char}, ${pos} de ${total}`,
            picker: 'Letra de entrada',
            placeholder: 'Escolher letra',
          }}
          background={<Mosaic />}
          front={<Front />}
          style={{ '--gp-paper': 'var(--background)', '--gp-ink': 'var(--espresso)', '--gp-field': 'var(--espresso)', '--gp-foreground': 'var(--cream)' }}
        >
          <Story />
        </GlyphPortal>
      ) : (
        <div className="min-h-svh bg-background" aria-hidden="true" />
      )}
    </div>
  )
}
