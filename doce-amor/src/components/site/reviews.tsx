import { ArrowUpRight, HeartHandshake, Medal, Repeat2, Wallet } from 'lucide-react'
import { FacebookIcon, GoogleIcon, InstagramIcon, Stars } from '@/components/brand/icons'
import { Button } from '@/components/ui/button'
import { PRODUCTS } from '@/data/catalog'
import { REVIEW_THEMES, STORE } from '@/data/store-info'
import { Reveal, SectionHeading } from './section'

const THEME_ICONS = [HeartHandshake, Medal, Wallet, Repeat2]

const FEED = ['cafe-especial-flor', 'fofura-pink', 'cesta-familia', 'love', 'box-luxo-rose', 'cafe-delicia-decorada']
  .map((id) => PRODUCTS.find((p) => p.id === id))
  .filter((p) => p != null)

export function Reviews() {
  return (
    <section id="avaliacoes" className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-espresso p-7 text-cream shadow-lift sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-honey/15 blur-3xl" />
              <p className="eyebrow text-honey">Avaliações</p>
              <div className="mt-5 flex items-end gap-4">
                <span className="font-display-soft text-[5.5rem] font-semibold leading-[0.85] tracking-[-0.04em] text-cream">{STORE.rating.value}</span>
                <div className="pb-2">
                  <Stars size={20} className="text-honey" />
                  <p className="mt-1.5 text-sm text-cream/70">{STORE.rating.count} avaliações no Google</p>
                </div>
              </div>
              <p className="font-display-soft mt-7 text-[1.35rem] italic leading-snug text-cream/90">Nota máxima no Google: quem recebe uma cesta da Doce Amor, recomenda.</p>
              <Button variant="cream" size="lg" className="mt-8" asChild>
                <a href={STORE.googleUrl} target="_blank" rel="noopener noreferrer">
                  <GoogleIcon size={18} />
                  Ler as avaliações no Google
                  <ArrowUpRight className="size-4" />
                </a>
              </Button>
            </div>
          </Reveal>

          <div>
            <SectionHeading eyebrow="O que os clientes destacam" title={<>Carinho que aparece nos detalhes.</>}>
              Os pontos que mais se repetem nas avaliações da loja.
            </SectionHeading>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {REVIEW_THEMES.map((t, i) => {
                const Icon = THEME_ICONS[i] ?? HeartHandshake
                return (
                  <li key={t.title}>
                    <Reveal delay={i * 80} className="h-full">
                      <div className="h-full rounded-[1.4rem] border border-border bg-card p-5">
                        <span className="flex items-center gap-2.5">
                          <span className="grid size-9 place-items-center rounded-xl bg-accent text-caramel-ink">
                            <Icon className="size-[18px]" strokeWidth={1.9} />
                          </span>
                          <span className="font-bold text-espresso">{t.title}</span>
                        </span>
                        <p className="mt-3 text-[0.93rem] leading-relaxed text-muted-foreground">{t.text}</p>
                      </div>
                    </Reveal>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        {/* Instagram */}
        <div className="mt-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">No Instagram</p>
              <h3 className="font-display-soft mt-3 text-[1.9rem] font-semibold leading-tight tracking-[-0.015em] text-espresso">{STORE.instagram.handle}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{STORE.instagram.followers} seguidores acompanhando cada nova cesta.</p>
            </div>
            <div className="flex gap-2.5">
              <Button variant="outline" asChild>
                <a href={STORE.instagram.url} target="_blank" rel="noopener noreferrer">
                  <InstagramIcon size={17} />
                  Seguir
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href={STORE.facebook.url} target="_blank" rel="noopener noreferrer" aria-label={`Facebook: ${STORE.facebook.name}`}>
                  <FacebookIcon size={17} />
                  Facebook
                </a>
              </Button>
            </div>
          </div>
          <ul className="mt-7 grid grid-cols-3 gap-1.5 sm:gap-2.5 lg:grid-cols-6">
            {FEED.map((p) => (
              <li key={p.id}>
                <a href={STORE.instagram.url} target="_blank" rel="noopener noreferrer" className="group relative block overflow-hidden rounded-xl sm:rounded-2xl" aria-label={`${p.name} no Instagram da loja`}>
                  <img src={p.image.src} alt="" loading="lazy" decoding="async" width={480} height={480} className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 grid place-items-center bg-espresso/0 text-cream opacity-0 transition group-hover:bg-espresso/35 group-hover:opacity-100">
                    <InstagramIcon size={26} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
