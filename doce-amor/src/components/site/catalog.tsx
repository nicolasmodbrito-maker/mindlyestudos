import { ArrowRight, BookOpen, PenLine, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { WhatsAppIcon } from '@/components/brand/icons'
import { Button } from '@/components/ui/button'
import { CATEGORIES, type CategoryId } from '@/data/catalog'
import { CARD_DESIGNS } from '@/data/cards'
import { STORE } from '@/data/store-info'
import { priceLabel } from '@/lib/format'
import { cn } from '@/lib/utils'
import { quoteRequest, waLink } from '@/lib/whatsapp'
import { useProducts, type LiveProduct } from '@/store/admin'
import { useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import { CardThumb } from './card-art'
import { Reveal, SectionHeading } from './section'

type Filter = 'todos' | CategoryId

export function Catalog() {
  const products = useProducts()
  const [filter, setFilter] = useState<Filter>('todos')

  const groups = useMemo(
    () =>
      CATEGORIES.filter((c) => filter === 'todos' || c.id === filter).map((c) => ({
        ...c,
        items: products.filter((p) => p.category === c.id),
      })),
    [products, filter],
  )

  const chips: { id: Filter; label: string; count: number }[] = [
    { id: 'todos', label: 'Todos', count: products.length },
    ...CATEGORIES.map((c) => ({ id: c.id as Filter, label: c.label, count: products.filter((p) => p.category === c.id).length })),
  ]

  return (
    <section id="catalogo" className="relative scroll-mt-16 bg-background pb-20 pt-20 sm:pt-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow="Catálogo" title={<>Escolha a cesta. O carinho fica por nossa conta.</>}>
            Valores do catálogo oficial da loja. Toque numa cesta para ver tudo o que vem nela e personalizar cartão, mimos e horário de entrega.
          </SectionHeading>
          <a
            href={STORE.catalogUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3 self-start rounded-2xl border border-border bg-card px-4 py-3 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift lg:self-auto"
          >
            <span className="grid size-10 place-items-center rounded-full bg-whatsapp/12 text-whatsapp-ink">
              <BookOpen className="size-5" />
            </span>
            <span className="text-left">
              <span className="block text-sm font-semibold text-espresso">Catálogo no WhatsApp</span>
              <span className="block text-xs text-muted-foreground">Abra direto no app, com as mesmas cestas</span>
            </span>
          </a>
        </div>
      </div>

      {/* Category chips: sticky under the bar on small screens. */}
      <div className="sticky top-16 z-30 mt-8 border-y border-border/60 bg-background/95 backdrop-blur-lg supports-[backdrop-filter]:bg-background/85">
        <div className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 sm:px-6" role="tablist" aria-label="Categorias">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={filter === c.id}
              onClick={() => {
                setFilter(c.id)
                document.getElementById('catalogo-lista')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className={cn(
                'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition',
                filter === c.id ? 'border-espresso bg-espresso text-cream' : 'border-border bg-card text-cocoa hover:border-caramel/60 hover:text-espresso',
              )}
            >
              {c.label}
              <span className={cn('text-xs font-medium', filter === c.id ? 'text-cream/70' : 'text-muted-foreground')}>{c.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div id="catalogo-lista" className="mx-auto max-w-6xl scroll-mt-32 px-4 sm:px-6">
        {groups.map((g) => (
          <div key={g.id} className="pt-10">
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-display-soft text-2xl font-semibold tracking-[-0.01em] text-espresso">{g.label}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{g.blurb}</p>
              </div>
              {g.id === 'sob-encomenda' && (
                <a href={waLink('Olá, Doce Amor! Quero montar uma cesta sob encomenda.')} target="_blank" rel="noopener noreferrer" className="hidden shrink-0 text-sm font-semibold text-caramel-ink underline-offset-4 hover:underline sm:inline">
                  Montar do meu jeito
                </a>
              )}
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:gap-x-7">
              {g.items.map((p, i) => (
                <li key={p.id}>
                  <Reveal delay={(i % 3) * 70} className="h-full">
                    <ProductCard product={p} />
                  </Reveal>
                </li>
              ))}
              <Filler count={g.items.length} />
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export function ProductCard({ product: p }: { product: LiveProduct }) {
  const openProduct = useUi((s) => s.openProduct)
  const add = useCart((s) => s.add)
  const setOpen = useCart((s) => s.setOpen)
  const cardDraft = useCart((s) => s.cardDraft)
  const quote = p.price == null

  const quickAdd = () => {
    add(p.id, { card: cardDraft, occasion: p.occasions[0] })
    toast.success(`${p.name} na sacola`, {
      description: 'Cartão, mimos e horário você ajusta antes de enviar.',
      action: { label: 'Ver sacola', onClick: () => setOpen(true) },
    })
  }

  return (
    <article className="group relative flex h-full flex-col">
      <button type="button" onClick={() => openProduct(p.id)} className="block w-full text-left" aria-label={`${p.name}, ${priceLabel(p.price)}. Ver detalhes`}>
        <div className="relative aspect-square overflow-hidden rounded-[1.35rem] bg-linen shadow-soft ring-1 ring-espresso/5">
          <img
            src={p.image.src}
            srcSet={p.image.srcSet}
            sizes={p.image.sizes}
            alt={p.alt}
            loading="lazy"
            decoding="async"
            width={480}
            height={480}
            className={cn('size-full object-cover transition duration-700 ease-out group-hover:scale-[1.045]', !p.available && 'grayscale-[.6] opacity-70')}
          />
          {p.badge && p.available && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-cream/92 px-2.5 py-1 text-[11px] font-semibold text-espresso shadow-sm backdrop-blur">{p.badge}</span>
          )}
          {!p.available && (
            <span className="absolute inset-x-2.5 bottom-2.5 rounded-full bg-espresso/85 px-3 py-1.5 text-center text-[11.5px] font-semibold text-cream backdrop-blur">Indisponível hoje</span>
          )}
        </div>
        <h4 className="font-display-soft mt-3 line-clamp-2 text-[1.02rem] font-semibold leading-snug text-espresso sm:text-[1.08rem]">{p.name}</h4>
        <p className="mt-1 line-clamp-1 text-[13px] text-muted-foreground">
          {p.serves ?? (p.listKind === 'itens' ? `${p.items.length} itens na caixa` : p.tagline)}
        </p>
      </button>
      <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
        <span className={cn('text-[15px] font-bold tracking-[-0.01em]', quote ? 'text-cocoa' : 'text-espresso')}>{priceLabel(p.price)}</span>
        {quote ? (
          <Button variant="whatsapp" size="icon-sm" asChild>
            <a href={waLink(quoteRequest(p))} target="_blank" rel="noopener noreferrer" aria-label={`Pedir orçamento de ${p.name} no WhatsApp`}>
              <WhatsAppIcon size={16} />
            </a>
          </Button>
        ) : (
          <Button size="icon-sm" onClick={quickAdd} disabled={!p.available} aria-label={`Adicionar ${p.name} à sacola`} className="shadow-soft">
            <Plus className="size-[18px]" />
          </Button>
        )}
      </div>
    </article>
  )
}

/** On three-column screens, closes an incomplete row with something useful. */
function Filler({ count }: { count: number }) {
  const gap = (3 - (count % 3)) % 3
  if (gap === 0) return null
  if (gap === 1) {
    return (
      <li className="hidden md:block">
        <a
          href={STORE.catalogUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex aspect-square flex-col justify-between overflow-hidden rounded-[1.35rem] bg-espresso p-6 text-cream shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-honey/15 blur-2xl" />
          <span className="grid size-12 place-items-center rounded-2xl bg-cream/10 text-honey">
            <BookOpen className="size-6" />
          </span>
          <span>
            <span className="font-display-soft block text-[1.55rem] font-semibold leading-tight">Veja também no WhatsApp</span>
            <span className="mt-2 block text-sm leading-relaxed text-cream/70">O catálogo oficial da loja abre direto no app, com as mesmas cestas e valores.</span>
          </span>
          <span className="inline-flex items-center gap-2 text-sm font-bold text-honey">
            Abrir o catálogo
            <ArrowRight className="size-4 transition group-hover:translate-x-1" />
          </span>
        </a>
      </li>
    )
  }
  const [a, b] = [CARD_DESIGNS[2]!, CARD_DESIGNS[0]!]
  return (
    <li className="hidden md:col-span-2 md:block">
      <a
        href="#cartoes"
        className="group relative grid h-full min-h-[16rem] grid-cols-[1.1fr_1fr] items-center gap-6 overflow-hidden rounded-[1.35rem] bg-espresso p-7 text-cream shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift lg:p-9"
      >
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 80% at 85% 50%, rgba(229,189,108,.22), transparent 70%)' }} />
        <span className="relative">
          <span className="grid size-12 place-items-center rounded-2xl bg-cream/10 text-honey">
            <PenLine className="size-6" />
          </span>
          <span className="font-display-soft mt-5 block text-[1.7rem] font-semibold leading-tight lg:text-[2rem]">O cartão faz metade da surpresa.</span>
          <span className="mt-2 block max-w-sm text-sm leading-relaxed text-cream/70">Escolha o modelo no ateliê e escreva a mensagem: ela já vem pronta quando você montar a cesta.</span>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-honey">
            Abrir o ateliê de cartões
            <ArrowRight className="size-4 transition group-hover:translate-x-1" />
          </span>
        </span>
        <span className="relative mx-auto block w-full max-w-[15rem]" aria-hidden="true">
          <span className="absolute inset-0 block rotate-[9deg] transition duration-500 group-hover:rotate-[13deg]">
            <CardThumb design={b} className="rounded-xl shadow-lift">
              <span className="block" style={{ aspectRatio: '1.42' }} />
            </CardThumb>
          </span>
          <span className="relative block -rotate-6 transition duration-500 group-hover:-rotate-3">
            <CardThumb design={a} className="rounded-xl shadow-lift">
              <span className="block" style={{ aspectRatio: '1.42' }} />
            </CardThumb>
          </span>
        </span>
      </a>
    </li>
  )
}
