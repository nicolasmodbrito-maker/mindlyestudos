import { ChevronDown, ChevronUp, RotateCcw, Sparkles } from 'lucide-react'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { RoseSprig } from '@/components/brand/icons'
import CardCarousel3D from '@/components/ui/3d-card-carousel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { MESSAGE_IDEAS } from '@/data/catalog'
import { CARD_DESIGNS, type CardDesign } from '@/data/cards'
import { cn } from '@/lib/utils'
import { useCart } from '@/store/cart'
import { CardBack, CardFront } from './card-art'
import { Chip } from './controls'
import { Reveal, SectionHeading } from './section'

const MESSAGE_MAX = 240
const STAGE_FADE = 'linear-gradient(to bottom, transparent, #000 4.5rem, #000 calc(100% - 4.5rem), transparent)'

/** Back of the cards that are not being written: paper with the shop's mark. */
function PaperBack() {
  return (
    <div className="absolute inset-0 grid place-items-center" style={{ background: 'linear-gradient(180deg,#fffdf8,#f6ead8)' }}>
      <div className="paper-grain absolute inset-0" />
      <div className="relative flex flex-col items-center text-caramel-ink/70">
        <span className="font-script text-[9cqw] leading-none">Doce Amor</span>
        <RoseSprig style={{ width: '16cqw', height: 'auto', marginTop: '1cqw' }} />
      </div>
    </div>
  )
}

/**
 * Ateliê de cartões — the 3D card carousel from the base, now a real tool:
 * roll through the designs, write the message on the back, and keep it for the
 * basket.
 */
export function CardStudio() {
  const draft = useCart((s) => s.cardDraft)
  const setCardDraft = useCart((s) => s.setCardDraft)
  const startIndex = Math.max(0, CARD_DESIGNS.findIndex((d) => d.id === draft?.designId))

  const [active, setActive] = useState(startIndex)
  const [flipped, setFlipped] = useState(false)
  const [message, setMessage] = useState(draft?.message ?? '')
  const [to, setTo] = useState(draft?.to ?? '')
  const [from, setFrom] = useState(draft?.from ?? '')

  const design = CARD_DESIGNS[active] ?? CARD_DESIGNS[0]!
  const count = CARD_DESIGNS.length

  const go = useCallback((i: number) => {
    setActive(((i % count) + count) % count)
    setFlipped(false)
  }, [count])

  const onActiveChange = useCallback((i: number) => {
    setActive(i)
    setFlipped(false)
  }, [])

  const keep = () => {
    setCardDraft({ designId: design.id, message: message.trim(), to: to.trim(), from: from.trim() })
    toast.success('Cartão guardado!', {
      description: 'Ele já vem escolhido quando você personalizar a cesta.',
      action: {
        label: 'Escolher cesta',
        onClick: () => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }),
      },
    })
  }

  return (
    <section id="cartoes" className="relative isolate overflow-hidden bg-espresso py-20 text-cream sm:py-28">
      {/* warm light and grain */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(60% 50% at 18% 12%, rgba(229,189,108,.20), transparent 70%), radial-gradient(50% 45% at 85% 80%, rgba(201,139,127,.18), transparent 70%), radial-gradient(80% 60% at 50% 110%, rgba(169,116,63,.35), transparent 70%)',
        }}
      />
      <div className="paper-grain pointer-events-none absolute inset-0 -z-10 opacity-60 mix-blend-soft-light" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Ateliê de cartões" tone="cream" title={<>Escreva o que o coração mandar.</>}>
          Gire os cartões, escolha o seu e escreva a mensagem no verso. Ele vai junto com a cesta, do jeitinho que você escrever.
        </SectionHeading>

        <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:mt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
          {/* The drum */}
          <Reveal className="min-w-0">
            <div className="relative">
              <div
                className="relative h-[25rem] sm:h-[29rem] lg:h-[33rem]"
                // The drum fades into the room at the top and bottom, on any background.
                style={{ maskImage: STAGE_FADE, WebkitMaskImage: STAGE_FADE }}
              >
                <CardCarousel3D<CardDesign>
                  items={CARD_DESIGNS}
                  getKey={(d) => d.id}
                  activeIndex={active}
                  onActiveChange={onActiveChange}
                  flipped={flipped}
                  onFlippedChange={setFlipped}
                  aspect={1.42}
                  maxCardWidth={400}
                  radius={14}
                  edgeColor="#d9b36c"
                  label="Modelos de cartão"
                  itemLabel={(d) => `Cartão “${d.title}”`}
                  className="rounded-[2rem] focus-visible:ring-2 focus-visible:ring-honey/60"
                  renderFront={(d) => <CardFront design={d} />}
                  renderBack={(d) => (d.id === design.id ? <CardBack message={message} to={to} from={from} /> : <PaperBack />)}
                />
              </div>

              <div className="mt-2 flex items-center justify-center gap-3">
                <Button variant="ghost" size="icon" className="text-cream hover:bg-cream/10" aria-label="Cartão anterior" onClick={() => go(active - 1)}>
                  <ChevronUp className="size-5" />
                </Button>
                <span className="min-w-[5.5rem] text-center text-[13px] font-semibold tabular-nums text-cream/75">
                  {active + 1} de {count}
                </span>
                <Button variant="ghost" size="icon" className="text-cream hover:bg-cream/10" aria-label="Próximo cartão" onClick={() => go(active + 1)}>
                  <ChevronDown className="size-5" />
                </Button>
                <Button variant="outline" size="sm" className="ml-1 border-cream/25 bg-transparent text-cream hover:border-cream/40 hover:bg-cream/10" onClick={() => setFlipped((f) => !f)}>
                  <RotateCcw className="size-3.5" />
                  {flipped ? 'Ver frente' : 'Ver verso'}
                </Button>
              </div>
              <p className="mt-2 text-center text-[12px] text-cream/55">Arraste o cartão para girar · toque nele para virar</p>
            </div>
          </Reveal>

          {/* The writing desk */}
          <Reveal delay={120} className="min-w-0">
            <div className="rounded-[1.75rem] border border-cream/12 bg-cream/[0.06] p-5 shadow-[0_30px_80px_-40px_rgba(0,0,0,.6)] backdrop-blur-sm sm:p-7">
              <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-honey">Modelo</p>
              <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:-mx-7 sm:px-7 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0" role="radiogroup" aria-label="Modelo do cartão">
                {CARD_DESIGNS.map((d, i) => (
                  <Chip key={d.id} tone="cream" selected={i === active} onClick={() => go(i)} className="min-h-9 text-[13px]">
                    {d.title}
                  </Chip>
                ))}
              </div>

              <div className="mt-6 grid gap-1.5">
                <div className="flex items-baseline justify-between">
                  <Label htmlFor="cs-message" className="text-cream">
                    Sua mensagem
                  </Label>
                  <span className="text-[12px] tabular-nums text-cream/50">
                    {message.length}/{MESSAGE_MAX}
                  </span>
                </div>
                <Textarea
                  id="cs-message"
                  rows={4}
                  value={message}
                  maxLength={MESSAGE_MAX}
                  onFocus={() => setFlipped(true)}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escreva aqui. O verso do cartão mostra tudo em tempo real."
                  className="border-cream/15 bg-cream/[0.07] text-cream placeholder:text-cream/40 focus-visible:border-honey"
                />
              </div>

              <div className="mt-3 flex flex-col gap-2">
                {MESSAGE_IDEAS[design.occasion].map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => {
                      setMessage(idea)
                      setFlipped(true)
                    }}
                    className="flex items-start gap-2 rounded-xl border border-dashed border-honey/30 px-3 py-2 text-left text-[13px] leading-snug text-cream/80 transition hover:border-honey/70 hover:bg-cream/[0.05] hover:text-cream"
                  >
                    <Sparkles className="mt-0.5 size-3.5 shrink-0 text-honey" />
                    {idea}
                  </button>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="cs-to" className="text-cream">
                    Para
                  </Label>
                  <Input id="cs-to" value={to} maxLength={40} onFocus={() => setFlipped(true)} onChange={(e) => setTo(e.target.value)} placeholder="Quem recebe" className="border-cream/15 bg-cream/[0.07] text-cream placeholder:text-cream/40 focus-visible:border-honey" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="cs-from" className="text-cream">
                    De
                  </Label>
                  <Input id="cs-from" value={from} maxLength={40} onFocus={() => setFlipped(true)} onChange={(e) => setFrom(e.target.value)} placeholder="Quem envia" className="border-cream/15 bg-cream/[0.07] text-cream placeholder:text-cream/40 focus-visible:border-honey" />
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Button variant="gold" size="lg" className="flex-1" onClick={keep}>
                  Usar este cartão na cesta
                </Button>
              </div>
              <p className={cn('mt-3 text-[12.5px] leading-snug text-cream/55', draft && 'text-honey/90')}>
                {draft ? 'Você já tem um cartão guardado. Ao guardar de novo, ele é atualizado.' : 'O cartão fica guardado neste aparelho e aparece pronto quando você escolher a cesta.'}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
