import { Clock3, MapPin, Navigation, Phone, Sunrise, Truck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { WhatsAppIcon } from '@/components/brand/icons'
import { Button } from '@/components/ui/button'
import { PERIODS } from '@/data/catalog'
import { STORE } from '@/data/store-info'
import { GREETING, waLink } from '@/lib/whatsapp'
import { Reveal, SectionHeading } from './section'

/** The map only loads when it is about to be seen. */
function LazyMap() {
  const ref = useRef<HTMLDivElement>(null)
  const [load, setLoad] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) {
        setLoad(true)
        io.disconnect()
      }
    }, { rootMargin: '400px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className="relative h-full min-h-[18rem] w-full overflow-hidden bg-linen">
      <div className="absolute inset-0 grid place-items-center text-center text-sm text-muted-foreground">
        <span className="flex flex-col items-center gap-2">
          <MapPin className="size-6 text-caramel" />
          Carregando o mapa…
        </span>
      </div>
      {load && (
        <iframe
          title="Mapa: Doce Amor no Res. Parque Flamboyant, Goiânia"
          src={STORE.mapEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0 [filter:sepia(.18)_saturate(.9)]"
        />
      )}
    </div>
  )
}

export function Delivery() {
  return (
    <section id="entrega" className="bg-background pb-20 pt-4 sm:pb-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Entrega" title={<>Levamos o carinho até a porta.</>}>
          Entregas em Goiânia e em Águas Lindas de Goiás, no dia e no período que você escolher. A taxa de entrega é calculada pela loja conforme o endereço.
        </SectionHeading>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_1.15fr]">
          <Reveal className="h-full">
            <div className="grid h-full gap-4">
              <div className="rounded-[1.6rem] border border-border bg-card p-6">
                <p className="flex items-center gap-2 font-bold text-espresso">
                  <Truck className="size-5 text-caramel" />
                  Onde entregamos
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {STORE.regions.map((r) => (
                    <li key={r} className="rounded-full bg-accent px-3.5 py-1.5 text-sm font-semibold text-espresso">
                      {r}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[13px] leading-snug text-muted-foreground">Outra cidade ou bairro mais distante? Chame no WhatsApp: a loja diz na hora se consegue entregar.</p>
              </div>

              <div className="rounded-[1.6rem] border border-border bg-card p-6">
                <p className="flex items-center gap-2 font-bold text-espresso">
                  <Sunrise className="size-5 text-caramel" />
                  Períodos de entrega
                </p>
                <ul className="mt-4 grid grid-cols-2 gap-2.5">
                  {PERIODS.map((p) => (
                    <li key={p.id} className="rounded-2xl bg-secondary/70 px-3.5 py-3">
                      <span className="block text-sm font-bold text-espresso">{p.label}</span>
                      <span className="block text-[12.5px] text-muted-foreground">{p.hint}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[13px] leading-snug text-muted-foreground">Para datas especiais, como Dia das Mães e Dia dos Namorados, peça com antecedência.</p>
              </div>

              <div className="flex items-center gap-4 rounded-[1.6rem] bg-espresso p-6 text-cream">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-cream/10 text-honey">
                  <Clock3 className="size-6" />
                </span>
                <div>
                  <p className="font-bold">{STORE.hours}</p>
                  <p className="text-[13px] text-cream/70">Pode chamar de madrugada para garantir a surpresa do café da manhã.</p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120} className="h-full">
            <div className="flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-border bg-card">
              <div className="min-h-[18rem] flex-1">
                <LazyMap />
              </div>
              <div className="p-6">
                <p className="flex items-start gap-2 font-bold text-espresso">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-caramel" />
                  <span>
                    {STORE.address.street}
                    <span className="block text-sm font-medium text-muted-foreground">
                      {STORE.address.district}, {STORE.address.city} – {STORE.address.state}, {STORE.address.zip}
                    </span>
                  </span>
                </p>
                <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                  <Button variant="outline" asChild>
                    <a href={STORE.directionsUrl} target="_blank" rel="noopener noreferrer">
                      <Navigation className="size-4" />
                      Como chegar
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href={STORE.phoneHref}>
                      <Phone className="size-4" />
                      Ligar
                    </a>
                  </Button>
                  <Button variant="whatsapp" asChild>
                    <a href={waLink(GREETING)} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon size={17} />
                      WhatsApp
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
