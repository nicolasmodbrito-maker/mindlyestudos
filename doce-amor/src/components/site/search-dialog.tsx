import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { WhatsAppIcon } from '@/components/brand/icons'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { CATEGORIES, OCCASIONS, type OccasionId } from '@/data/catalog'
import { priceLabel } from '@/lib/format'
import { cn } from '@/lib/utils'
import { waLink } from '@/lib/whatsapp'
import { useProducts } from '@/store/admin'
import { useUi } from '@/store/ui'
import { Chip } from './controls'

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Search the catalog by name, item ("ferrero", "balão") or occasion. */
export function SearchDialog() {
  const open = useUi((s) => s.searchOpen)
  const setSearch = useUi((s) => s.setSearch)
  const openProduct = useUi((s) => s.openProduct)
  const products = useProducts()
  const [q, setQ] = useState('')
  const [occasion, setOccasion] = useState<OccasionId | null>(null)

  const results = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean)
    return products.filter((p) => {
      if (occasion && !p.occasions.includes(occasion)) return false
      if (!words.length) return true
      const hay = fold([p.name, p.tagline, ...p.items, CATEGORIES.find((c) => c.id === p.category)?.label ?? ''].join(' '))
      return words.every((w) => hay.includes(w))
    })
  }, [products, q, occasion])

  const choose = (id: string) => {
    setSearch(false)
    window.setTimeout(() => openProduct(id), 180)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setSearch(o)
        if (!o)
          window.setTimeout(() => {
            setQ('')
            setOccasion(null)
          }, 250)
      }}
    >
      <DialogContent className="top-[max(1rem,6svh)] flex max-h-[min(44rem,calc(100svh-2rem))] translate-y-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Buscar no catálogo</DialogTitle>
        <DialogDescription className="sr-only">Digite o nome de uma cesta, um item ou escolha uma ocasião.</DialogDescription>
        <div className="flex items-center gap-3 border-b border-border px-4 pr-14">
          <Search className="size-5 shrink-0 text-caramel-ink" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar: café, ferrero, balão, vinho…"
            className="h-16 w-full bg-transparent text-[1.02rem] text-espresso outline-none placeholder:text-muted-foreground/70"
            aria-label="Buscar no catálogo"
            type="search"
            enterKeyHint="search"
          />
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-border px-4 py-3" role="radiogroup" aria-label="Filtrar por ocasião">
          {OCCASIONS.map((o) => (
            <Chip key={o.id} selected={occasion === o.id} onClick={() => setOccasion(occasion === o.id ? null : o.id)} className="min-h-9 text-[13px]">
              {o.label}
            </Chip>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {results.length ? (
            <ul>
              {results.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => choose(p.id)} className="flex w-full items-center gap-3.5 rounded-2xl p-2.5 text-left transition hover:bg-accent/60 focus-visible:bg-accent/60">
                    <img src={p.image.src} alt="" className={cn('size-14 shrink-0 rounded-xl bg-linen object-cover', !p.available && 'opacity-60 grayscale')} width={56} height={56} loading="lazy" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-espresso">{p.name}</span>
                      <span className="block truncate text-[12.5px] text-muted-foreground">
                        {CATEGORIES.find((c) => c.id === p.category)?.label} · {p.available ? p.tagline : 'Indisponível hoje'}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-espresso">{priceLabel(p.price)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="grid place-items-center px-6 py-12 text-center">
              <p className="font-display-soft text-xl text-espresso">Não achamos “{q}”</p>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">A loja monta cestas sob encomenda. Conte o que você imaginou:</p>
              <a
                href={waLink(`Olá, Doce Amor! Procurei no site por "${q}". Vocês conseguem montar algo assim?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-semibold text-white shadow-soft transition hover:bg-whatsapp-ink"
              >
                <WhatsAppIcon size={18} />
                Perguntar no WhatsApp
              </a>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
