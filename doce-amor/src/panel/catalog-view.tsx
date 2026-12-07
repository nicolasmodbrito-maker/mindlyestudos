import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { CATEGORIES, PRODUCTS } from '@/data/catalog'
import { money } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useAdmin, useProducts, type LiveProduct } from '@/store/admin'

const parsePrice = (raw: string) => {
  const clean = raw.replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')
  const n = Number.parseFloat(clean)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null
}

const toField = (n: number | null) => (n == null ? '' : n.toFixed(2).replace('.', ','))

function PriceField({ product }: { product: LiveProduct }) {
  const setOverride = useAdmin((s) => s.setOverride)
  const base = PRODUCTS.find((p) => p.id === product.id)?.price ?? null
  const [text, setText] = useState(toField(product.price))
  const changed = product.price !== base

  const commit = () => {
    const value = text.trim() ? parsePrice(text) : null
    if (text.trim() && value == null) {
      setText(toField(product.price))
      toast.error('Valor inválido', { description: 'Use só números, por exemplo 198,00.' })
      return
    }
    const next = value ?? base
    if (next === product.price) {
      setText(toField(product.price))
      return
    }
    setOverride(product.id, { price: value == null ? undefined : value })
    setText(toField(next))
    toast.success(`${product.name}: ${next == null ? 'sob consulta' : money(next)}`)
  }

  return (
    <label className="relative block w-[7.5rem]">
      <span className="sr-only">Preço de {product.name}</span>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] font-semibold text-muted-foreground">R$</span>
      <input
        inputMode="decimal"
        value={text}
        placeholder={base == null ? 'consulta' : ''}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        className={cn(
          'h-10 w-full rounded-xl border bg-card pl-9 pr-3 text-right text-[14px] font-semibold tabular-nums text-espresso outline-none transition focus:border-caramel focus:ring-[3px] focus:ring-ring/25',
          changed ? 'border-caramel/70 bg-accent/40' : 'border-input',
        )}
      />
    </label>
  )
}

export function CatalogView() {
  const products = useProducts()
  const overrides = useAdmin((s) => s.overrides)
  const setOverride = useAdmin((s) => s.setOverride)
  const resetOverrides = useAdmin((s) => s.resetOverrides)
  const changed = Object.keys(overrides).length
  const [resetKey, setResetKey] = useState(0)

  return (
    <section aria-label="Catálogo" className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.4rem] border border-border bg-card p-4 sm:p-5">
        <div>
          <p className="font-bold text-espresso">Preços e disponibilidade</p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Mudou aqui, mudou no site. Cesta indisponível aparece como “Indisponível hoje”.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={!changed}
          onClick={() => {
            resetOverrides()
            setResetKey((k) => k + 1)
            toast.success('Catálogo restaurado', { description: 'Valores e disponibilidade voltaram ao original.' })
          }}
        >
          <RotateCcw className="size-3.5" />
          Restaurar original
        </Button>
      </div>

      {CATEGORIES.map((cat) => (
        <div key={cat.id} className="overflow-hidden rounded-[1.4rem] border border-border bg-card">
          <p className="border-b border-border bg-secondary/40 px-4 py-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-caramel-ink sm:px-5">{cat.label}</p>
          <ul className="divide-y divide-border">
            {products
              .filter((p) => p.category === cat.id)
              .map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-5">
                  <img src={p.image.src} alt="" width={48} height={48} className={cn('size-12 shrink-0 rounded-xl bg-linen object-cover', !p.available && 'opacity-50 grayscale')} />
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="truncate font-semibold text-espresso">{p.name}</p>
                    <p className={cn('text-[12.5px]', p.available ? 'text-muted-foreground' : 'font-semibold text-destructive')}>{p.available ? 'Disponível no site' : 'Indisponível hoje'}</p>
                  </div>
                  <div className="ml-auto flex items-center gap-3">
                    <PriceField key={`${p.id}:${resetKey}`} product={p} />
                    <Switch checked={p.available} onCheckedChange={(available) => setOverride(p.id, { available })} aria-label={`${p.name} disponível hoje`} />
                  </div>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
