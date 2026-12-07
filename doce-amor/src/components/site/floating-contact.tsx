import { BookOpen, LayoutGrid, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { WhatsAppIcon } from '@/components/brand/icons'
import { STORE } from '@/data/store-info'
import { money } from '@/lib/format'
import { cn } from '@/lib/utils'
import { GREETING, waLink } from '@/lib/whatsapp'
import { useProducts } from '@/store/admin'
import { cartCount, useCart } from '@/store/cart'

/** True once the hero has scrolled away (the hero has its own contact buttons). */
function usePastHero() {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const hero = document.getElementById('top')
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setPast(!(e?.isIntersecting ?? true)), { rootMargin: '0px 0px -55% 0px' })
    io.observe(hero)
    return () => io.disconnect()
  }, [])
  return past
}

/**
 * Always a way to reach the shop: a bottom bar on phones (catalog, WhatsApp
 * catalog, WhatsApp, or the bag once it has something) and a floating button
 * on larger screens.
 */
export function FloatingContact() {
  const past = usePastHero()
  const lines = useCart((s) => s.lines)
  const setOpen = useCart((s) => s.setOpen)
  const products = useProducts()
  const count = cartCount(lines)
  const subtotal = lines.reduce((sum, l) => sum + (products.find((p) => p.id === l.productId)?.price ?? 0) * l.qty, 0)

  return (
    <>
      {/* Phones */}
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2 transition-transform duration-500 ease-[cubic-bezier(.2,.9,.25,1)] md:hidden',
          past ? 'translate-y-0' : 'translate-y-[130%]',
        )}
        inert={!past}
      >
        <nav aria-label="Atalhos" className="mx-auto flex max-w-md items-stretch gap-2 rounded-[1.4rem] border border-espresso/10 bg-cream/90 p-1.5 shadow-lift backdrop-blur-xl">
          {count > 0 ? (
            <button type="button" onClick={() => setOpen(true)} className="flex min-w-0 flex-1 items-center gap-3 rounded-[1.05rem] bg-espresso px-3.5 text-left text-cream">
              <span className="relative">
                <ShoppingBag className="size-5" />
                <span className="absolute -right-2 -top-1.5 grid min-w-[17px] place-items-center rounded-full bg-honey px-1 text-[10px] font-bold leading-[17px] text-espresso">{count}</span>
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-[13.5px] font-bold">Ver sacola</span>
                <span className="block truncate text-[11.5px] text-cream/70">{subtotal > 0 ? money(subtotal) : 'valor sob consulta'} · finalizar pedido</span>
              </span>
            </button>
          ) : (
            <>
              <a href="#catalogo" className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[1.05rem] py-1.5 text-[11px] font-semibold text-cocoa transition active:bg-accent">
                <LayoutGrid className="size-5" />
                Catálogo
              </a>
              <a href={STORE.catalogUrl} target="_blank" rel="noopener noreferrer" className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[1.05rem] py-1.5 text-[11px] font-semibold text-cocoa transition active:bg-accent">
                <BookOpen className="size-5" />
                No WhatsApp
              </a>
            </>
          )}
          <a
            href={waLink(GREETING)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('flex items-center justify-center gap-2 rounded-[1.05rem] bg-whatsapp px-4 py-3 text-[13.5px] font-bold text-white', count > 0 ? 'shrink-0' : 'flex-[1.35]')}
            aria-label="Conversar no WhatsApp"
          >
            <WhatsAppIcon size={20} />
            {count === 0 && 'Conversar'}
          </a>
        </nav>
      </div>

      {/* Tablets and desktop */}
      <div
        className={cn(
          'fixed bottom-6 right-6 z-40 hidden flex-col items-end gap-3 transition-[opacity,transform] duration-500 md:flex',
          past ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
        )}
        inert={!past}
      >
        {count > 0 && (
          <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-3 rounded-full bg-espresso py-2.5 pl-4 pr-5 text-cream shadow-lift transition hover:-translate-y-0.5">
            <ShoppingBag className="size-5" />
            <span className="text-sm font-bold">
              {count} {count === 1 ? 'item' : 'itens'}
              {subtotal > 0 && <span className="font-medium text-cream/70"> · {money(subtotal)}</span>}
            </span>
          </button>
        )}
        <a
          href={waLink(GREETING)}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex h-14 items-center gap-0 overflow-hidden rounded-full bg-whatsapp pl-[15px] pr-[15px] text-white shadow-lift transition-all duration-300 hover:gap-2.5 hover:pr-5"
          aria-label="Conversar no WhatsApp"
        >
          <WhatsAppIcon size={26} />
          <span className="max-w-0 whitespace-nowrap text-sm font-bold opacity-0 transition-all duration-300 group-hover:max-w-40 group-hover:opacity-100">Fale com a gente</span>
        </a>
      </div>
    </>
  )
}
