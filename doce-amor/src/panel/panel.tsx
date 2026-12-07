import { ArrowLeft, Bell, BellOff, LayoutGrid, Lock, ReceiptText, Settings2, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { StampLogo, Wordmark } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAdmin } from '@/store/admin'
import { channel, useOrders } from '@/store/orders'
import { alertNewOrder, askNotifications, unlockAudio } from './alerts'
import { AlertsView } from './alerts-view'
import { CatalogView } from './catalog-view'
import { Kpis, OrdersView } from './orders-view'

/** Preview PIN: shown on the lock screen, since this is a demo for the shop. */
const PIN = '1234'
const SESSION_KEY = 'doce-amor:painel'

type Tab = 'pedidos' | 'catalogo' | 'avisos'
const TABS: { id: Tab; label: string; icon: typeof ReceiptText }[] = [
  { id: 'pedidos', label: 'Pedidos', icon: ReceiptText },
  { id: 'catalogo', label: 'Catálogo', icon: LayoutGrid },
  { id: 'avisos', label: 'Avisos', icon: Settings2 },
]

function Gate({ onEnter }: { onEnter: () => void }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (pin === PIN) {
      unlockAudio()
      onEnter()
    } else {
      setError(true)
      setPin('')
    }
  }
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-linen px-4 py-10">
      <div className="paper-grain pointer-events-none absolute inset-0" />
      <form onSubmit={submit} className="relative w-full max-w-sm rounded-[2rem] border border-border bg-card p-7 text-center shadow-lift sm:p-9">
        <StampLogo className="mx-auto w-44" />
        <h1 className="font-display-soft mt-5 text-[1.7rem] font-semibold text-espresso">Área da loja</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Pedidos, catálogo e avisos da Doce Amor.</p>
        <label htmlFor="pin" className="sr-only">
          PIN de acesso
        </label>
        <input
          id="pin"
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={4}
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, '').slice(0, 4))
            setError(false)
          }}
          aria-invalid={error}
          aria-describedby="pin-hint"
          placeholder="••••"
          className={cn(
            'mt-6 h-14 w-full rounded-2xl border bg-background text-center text-2xl font-bold tracking-[0.6em] text-espresso outline-none transition placeholder:text-espresso/20 focus:border-caramel focus:ring-[3px] focus:ring-ring/25',
            error ? 'border-destructive' : 'border-input',
          )}
        />
        <p id="pin-hint" className={cn('mt-2 text-[12.5px]', error ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
          {error ? 'PIN incorreto. Tente de novo.' : `Prévia: o PIN é ${PIN}.`}
        </p>
        <Button type="submit" size="lg" className="mt-5 w-full" disabled={pin.length < 4}>
          <Lock className="size-4" />
          Entrar no painel
        </Button>
        <a href="#" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-caramel-ink hover:underline">
          <ArrowLeft className="size-4" />
          Voltar ao site
        </a>
      </form>
    </main>
  )
}

/** Chime, notify and toast for orders that arrive while the panel is open. */
function useOrderAlerts() {
  useEffect(() => {
    let known = new Set(useOrders.getState().orders.map((o) => o.id))
    const unsubscribe = useOrders.subscribe((state) => {
      const fresh = state.orders.filter((o) => !known.has(o.id) && !o.demo)
      known = new Set(state.orders.map((o) => o.id))
      for (const order of fresh) alertNewOrder(order)
    })
    // A new order in another tab: read it from storage right away.
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === 'order') void useOrders.persist.rehydrate()
    }
    channel?.addEventListener('message', onMessage)
    return () => {
      unsubscribe()
      channel?.removeEventListener('message', onMessage)
    }
  }, [])
}

function Shell({ onLock }: { onLock: () => void }) {
  const [tab, setTab] = useState<Tab>('pedidos')
  const ordersRaw = useOrders((s) => s.orders)
  const seedDemo = useOrders((s) => s.seedDemo)
  const sound = useAdmin((s) => s.sound)
  const notify = useAdmin((s) => s.notify)
  const setSound = useAdmin((s) => s.setSound)
  const setNotify = useAdmin((s) => s.setNotify)
  const seeded = useRef(false)

  const orders = useMemo(() => [...ordersRaw].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [ordersRaw])
  const unseen = orders.filter((o) => !o.seen).length

  useOrderAlerts()

  // First visit: show sample orders so the panel can be explored straight away.
  useEffect(() => {
    if (seeded.current) return
    seeded.current = true
    if (useOrders.getState().orders.length === 0) seedDemo()
  }, [seedDemo])

  useEffect(() => {
    document.title = unseen ? `(${unseen}) Painel · Doce Amor` : 'Painel · Doce Amor'
  }, [unseen])

  return (
    <div className="min-h-svh bg-background pb-24 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-cream/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#" className="flex shrink-0 items-center gap-2.5 sm:gap-3" aria-label="Voltar ao site">
            <Wordmark className="text-[15px]" sub={false} />
            <span className="rounded-full bg-espresso px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-cream">Painel</span>
          </a>
          <div className="flex items-center gap-0.5 sm:gap-1">
            <Button variant="ghost" size="icon" aria-label={sound ? 'Desligar som' : 'Ligar som'} aria-pressed={sound} onClick={() => setSound(!sound)}>
              {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5 text-muted-foreground" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label={notify ? 'Desligar notificações' : 'Ligar notificações'}
              aria-pressed={notify}
              onClick={async () => {
                if (notify) return setNotify(false)
                setNotify((await askNotifications()) === 'granted')
              }}
            >
              {notify ? <Bell className="size-5" /> : <BellOff className="size-5 text-muted-foreground" />}
              {unseen > 0 && <span className="absolute right-1.5 top-1.5 grid min-w-[17px] place-items-center rounded-full bg-love px-1 text-[10px] font-bold leading-[17px] text-white">{unseen}</span>}
            </Button>
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
              <a href="#">Ver site</a>
            </Button>
            <Button variant="ghost" size="icon" aria-label="Sair do painel" onClick={onLock}>
              <Lock className="size-[18px]" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Doce Amor</p>
            <h1 className="font-display-soft mt-1.5 text-[2rem] font-semibold leading-tight tracking-[-0.02em] text-espresso">{greeting()}</h1>
          </div>
          {/* Desktop tabs */}
          <nav aria-label="Seções do painel" className="hidden rounded-full border border-border bg-card p-1 md:flex">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-current={tab === t.id ? 'page' : undefined}
                onClick={() => setTab(t.id)}
                className={cn('inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition', tab === t.id ? 'bg-espresso text-cream' : 'text-cocoa hover:text-espresso')}
              >
                <t.icon className="size-4" />
                {t.label}
                {t.id === 'pedidos' && unseen > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-love px-1.5 text-[11px] font-bold leading-5 text-white">{unseen}</span>}
              </button>
            ))}
          </nav>
        </div>

        {tab === 'pedidos' && (
          <>
            <Kpis orders={orders} />
            <OrdersView orders={orders} />
          </>
        )}
        {tab === 'catalogo' && <CatalogView />}
        {tab === 'avisos' && <AlertsView />}
      </main>

      {/* Phone tabs */}
      <nav aria-label="Seções do painel" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={tab === t.id ? 'page' : undefined}
              onClick={() => setTab(t.id)}
              className={cn('relative flex flex-col items-center gap-1 py-2.5 text-[11.5px] font-semibold', tab === t.id ? 'text-espresso' : 'text-muted-foreground')}
            >
              <t.icon className="size-5" />
              {t.label}
              {t.id === 'pedidos' && unseen > 0 && <span className="absolute left-1/2 top-1.5 ml-2 grid min-w-[17px] place-items-center rounded-full bg-love px-1 text-[10px] font-bold leading-[17px] text-white">{unseen}</span>}
              {tab === t.id && <span className="absolute inset-x-8 top-0 h-0.5 rounded-full bg-caramel" />}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Boa madrugada!'
  if (h < 12) return 'Bom dia!'
  if (h < 18) return 'Boa tarde!'
  return 'Boa noite!'
}

export default function Panel() {
  const [open, setOpen] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1'
    } catch {
      return false
    }
  })
  const enter = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1')
    } catch {
      /* private mode */
    }
    setOpen(true)
  }
  const lock = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      /* private mode */
    }
    setOpen(false)
  }
  return open ? <Shell onLock={lock} /> : <Gate onEnter={enter} />
}
