import { Search, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { WhatsAppIcon } from '@/components/brand/icons'
import { Wordmark } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { GREETING, waLink } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'
import { cartCount, useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import { NAV_LINKS } from './hero'

/** Compact bar that slides in once the hero has scrolled away. */
export function SiteHeader() {
  const [shown, setShown] = useState(false)
  const count = useCart((s) => cartCount(s.lines))
  const setOpen = useCart((s) => s.setOpen)
  const setSearch = useUi((s) => s.setSearch)

  useEffect(() => {
    const hero = document.getElementById('top')
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setShown(!(e?.isIntersecting ?? true)), { rootMargin: '-64px 0px 0px 0px' })
    io.observe(hero)
    return () => io.disconnect()
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-b border-border/70 bg-cream/85 backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(.2,.9,.25,1)] supports-[backdrop-filter]:bg-cream/75',
        shown ? 'translate-y-0' : '-translate-y-full',
      )}
      aria-hidden={!shown}
      inert={!shown}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="shrink-0" aria-label="Doce Amor, voltar ao início">
          <Wordmark className="text-[17px]" />
        </a>
        <nav aria-label="Seções" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-sm font-semibold text-cocoa">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="transition-colors hover:text-espresso">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon" aria-label="Buscar no catálogo" onClick={() => setSearch(true)}>
            <Search className="size-5" />
          </Button>
          <Button variant="ghost" size="icon" className="relative" aria-label={`Sacola, ${count} ${count === 1 ? 'item' : 'itens'}`} onClick={() => setOpen(true)}>
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute right-1 top-1 grid min-w-[18px] place-items-center rounded-full bg-love px-1 text-[10px] font-bold leading-[18px] text-white">{count}</span>
            )}
          </Button>
          <Button variant="whatsapp" size="sm" className="ml-1 hidden sm:inline-flex" asChild>
            <a href={waLink(GREETING)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={17} />
              Pedir no WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </header>
  )
}
