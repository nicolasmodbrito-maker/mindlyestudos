import { ArrowLeft, BookOpen, CalendarDays, Gift, Pencil, ShoppingBag, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { WhatsAppIcon } from '@/components/brand/icons'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { CITIES, EXTRAS, OCCASIONS, PAYMENTS, PERIODS } from '@/data/catalog'
import { cardById } from '@/data/cards'
import { STORE } from '@/data/store-info'
import { useIsDesktop } from '@/hooks/use-media-query'
import { dateLabel, isPhone, maskPhone, money, priceLabel, todayISO } from '@/lib/format'
import { cn } from '@/lib/utils'
import { GREETING, orderMessage, waLink } from '@/lib/whatsapp'
import { useProducts, type LiveProduct } from '@/store/admin'
import { cartCount, EMPTY_CHECKOUT, useCart, type CartLine, type Checkout } from '@/store/cart'
import { newOrderId, useOrders, type Order } from '@/store/orders'
import { useUi } from '@/store/ui'
import { Chip, Field, Stepper } from './controls'

type Step = 'itens' | 'entrega' | 'dados'
const STEPS: { id: Step; label: string }[] = [
  { id: 'itens', label: 'Sacola' },
  { id: 'entrega', label: 'Entrega' },
  { id: 'dados', label: 'Seus dados' },
]

type Errors = Partial<Record<keyof Checkout, string>>

function validate(step: Step, c: Checkout): Errors {
  const e: Errors = {}
  if (step === 'entrega') {
    if (c.recipientName.trim().length < 2) e.recipientName = 'Diga o nome de quem vai receber.'
    if (!c.date) e.date = 'Escolha o dia da entrega.'
    else if (c.date < todayISO(0)) e.date = 'Essa data já passou.'
    if (!c.period) e.period = 'Escolha um período.'
    if (c.district.trim().length < 2) e.district = 'Informe o bairro.'
    if (c.address.trim().length < 5) e.address = 'Informe rua, número e complemento.'
    if (c.recipientPhone && !isPhone(c.recipientPhone)) e.recipientPhone = 'Confira o telefone com DDD.'
  }
  if (step === 'dados') {
    if (c.customerName.trim().length < 2) e.customerName = 'Como podemos te chamar?'
    if (!isPhone(c.customerPhone)) e.customerPhone = 'Informe seu WhatsApp com DDD.'
  }
  return e
}

type Row = { line: CartLine; product: LiveProduct }

function useRows(): Row[] {
  const lines = useCart((s) => s.lines)
  const products = useProducts()
  return useMemo(
    () =>
      lines.flatMap((line) => {
        const product = products.find((p) => p.id === line.productId)
        return product ? [{ line, product }] : []
      }),
    [lines, products],
  )
}

function totals(rows: Row[]) {
  let subtotal = 0
  let hasQuote = false
  for (const { line, product } of rows) {
    if (product.price == null) hasQuote = true
    else subtotal += product.price * line.qty
  }
  return { subtotal, hasQuote }
}

/** The bag and the three-step checkout that ends in a WhatsApp message. */
export function CartSheet() {
  const open = useCart((s) => s.open)
  const setOpen = useCart((s) => s.setOpen)
  const isDesktop = useIsDesktop()
  const [step, setStep] = useState<Step>('itens')

  return (
    <Drawer
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) window.setTimeout(() => setStep('itens'), 350)
      }}
      direction={isDesktop ? 'right' : 'bottom'}
    >
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:h-[92svh] data-[vaul-drawer-direction=right]:sm:max-w-[31rem]">
        <CartBody step={step} setStep={setStep} />
      </DrawerContent>
    </Drawer>
  )
}

function CartBody({ step, setStep }: { step: Step; setStep: (s: Step) => void }) {
  const rows = useRows()
  const checkout = useCart((s) => s.checkout)
  const setCheckout = useCart((s) => s.setCheckout)
  const clear = useCart((s) => s.clear)
  const setOpen = useCart((s) => s.setOpen)
  const place = useOrders((s) => s.place)
  const setSent = useUi((s) => s.setSent)
  const [tried, setTried] = useState<Partial<Record<Step, boolean>>>({})

  const { subtotal, hasQuote } = totals(rows)
  const count = cartCount(rows.map((r) => r.line))
  const index = STEPS.findIndex((s) => s.id === step)
  const errors = tried[step] ? validate(step, checkout) : {}

  const next = () => {
    const found = validate(step, checkout)
    if (Object.keys(found).length) {
      setTried((t) => ({ ...t, [step]: true }))
      const first = Object.keys(found)[0]
      window.requestAnimationFrame(() => document.getElementById(`co-${first}`)?.focus())
      return
    }
    if (step === 'itens') setStep('entrega')
    else if (step === 'entrega') setStep('dados')
    else send()
  }

  const send = () => {
    const order: Order = {
      id: newOrderId(),
      createdAt: new Date().toISOString(),
      lines: rows.map(({ line, product }) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        qty: line.qty,
        occasion: line.occasion,
        card: line.card,
        extras: line.extras,
        notes: line.notes,
      })),
      subtotal,
      hasQuote,
      checkout: { ...checkout },
      status: 'novo',
      seen: false,
    }
    place(order)
    const link = waLink(orderMessage(order))
    window.open(link, '_blank', 'noopener,noreferrer')
    clear()
    // Keep who is ordering; the next gift probably goes somewhere else.
    setCheckout({ ...EMPTY_CHECKOUT, customerName: checkout.customerName, customerPhone: checkout.customerPhone, payment: checkout.payment })
    setTried({})
    setOpen(false)
    setSent(order.id, link)
    window.setTimeout(() => setStep('itens'), 350)
  }

  const empty = rows.length === 0

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 pb-3 pt-3 md:pt-5">
        {index > 0 ? (
          <Button variant="ghost" size="icon" aria-label="Voltar" onClick={() => setStep(STEPS[index - 1]!.id)}>
            <ArrowLeft className="size-5" />
          </Button>
        ) : (
          <span className="grid size-11 place-items-center rounded-full bg-accent text-caramel-ink">
            <ShoppingBag className="size-5" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <DrawerTitle className="font-display-soft text-[1.45rem] leading-tight text-espresso">{step === 'itens' ? 'Sua sacola' : step === 'entrega' ? 'Entrega' : 'Seus dados'}</DrawerTitle>
          <DrawerDescription className="text-[12.5px]">
            {empty ? 'Escolha uma cesta para começar.' : `${count} ${count === 1 ? 'item' : 'itens'} · o pedido segue pelo WhatsApp da loja`}
          </DrawerDescription>
        </div>
        <DrawerClose asChild>
          <Button variant="ghost" size="icon" aria-label="Fechar sacola">
            <X className="size-5" />
          </Button>
        </DrawerClose>
      </div>

      {!empty && (
        <ol className="mx-4 mb-1 grid grid-cols-3 gap-1.5" aria-label="Etapas do pedido">
          {STEPS.map((s, i) => (
            <li key={s.id} aria-current={i === index ? 'step' : undefined} className="grid gap-1.5">
              <span className={cn('h-1 rounded-full transition-colors', i <= index ? 'bg-caramel' : 'bg-espresso/10')} />
              <span className={cn('text-[11.5px] font-semibold', i === index ? 'text-espresso' : 'text-muted-foreground')}>{s.label}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6" data-vaul-no-drag>
        {empty ? (
          <EmptyBag />
        ) : step === 'itens' ? (
          <ItemsStep rows={rows} />
        ) : step === 'entrega' ? (
          <DeliveryStep errors={errors} />
        ) : (
          <DetailsStep errors={errors} rows={rows} subtotal={subtotal} hasQuote={hasQuote} />
        )}
      </div>

      {!empty && (
        <div className="border-t border-border bg-background/95 px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <div className="mb-2.5 flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">Subtotal{hasQuote ? ' + sob consulta' : ''}</span>
            <span className="text-lg font-bold tabular-nums text-espresso">{money(subtotal)}</span>
          </div>
          {step === 'dados' ? (
            <Button variant="whatsapp" size="lg" className="w-full" onClick={next}>
              <WhatsAppIcon size={19} />
              Enviar pedido pelo WhatsApp
            </Button>
          ) : (
            <Button size="lg" className="w-full" onClick={next}>
              {step === 'itens' ? 'Continuar para a entrega' : 'Continuar'}
            </Button>
          )}
          <p className="mt-2 text-center text-[11.5px] leading-snug text-muted-foreground">
            {step === 'dados' ? 'Você revisa a mensagem antes de enviar. Taxa de entrega e pagamento são confirmados pela loja.' : 'Taxa de entrega calculada pela loja conforme o endereço.'}
          </p>
        </div>
      )}
    </>
  )
}

function EmptyBag() {
  const setOpen = useCart((s) => s.setOpen)
  return (
    <div className="grid place-items-center px-4 pb-10 pt-8 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-accent text-caramel-ink">
        <Gift className="size-9" strokeWidth={1.6} />
      </span>
      <p className="font-display-soft mt-5 text-2xl text-espresso">Sua sacola está vazia</p>
      <p className="mt-2 max-w-xs text-sm text-muted-foreground">Escolha uma cesta no catálogo, personalize o cartão e mande o pedido pronto para a loja.</p>
      <div className="mt-6 grid w-full max-w-xs gap-2.5">
        <Button
          size="lg"
          onClick={() => {
            setOpen(false)
            window.setTimeout(() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }), 300)
          }}
        >
          Ver o catálogo
        </Button>
        <Button variant="outline" size="lg" asChild>
          <a href={STORE.catalogUrl} target="_blank" rel="noopener noreferrer">
            <BookOpen className="size-[18px]" />
            Catálogo no WhatsApp
          </a>
        </Button>
        <Button variant="ghost" asChild>
          <a href={waLink(GREETING)} target="_blank" rel="noopener noreferrer" className="text-whatsapp-ink">
            <WhatsAppIcon size={17} />
            Falar com a loja
          </a>
        </Button>
      </div>
    </div>
  )
}

function ItemsStep({ rows }: { rows: Row[] }) {
  const setQty = useCart((s) => s.setQty)
  const remove = useCart((s) => s.remove)
  const setOpen = useCart((s) => s.setOpen)
  const openProduct = useUi((s) => s.openProduct)

  const edit = (row: Row) => {
    setOpen(false)
    window.setTimeout(() => openProduct(row.product.id, row.line.key), 320)
  }

  return (
    <>
      <ul className="divide-y divide-border">
        {rows.map((row) => {
          const { line: l, product: p } = row
          const design = l.card ? cardById(l.card.designId) : undefined
          const occasion = OCCASIONS.find((o) => o.id === l.occasion)?.label
          return (
            <li key={l.key} className="flex gap-3.5 py-4">
              <img src={p.image.src} alt="" className="size-[5.25rem] shrink-0 rounded-2xl bg-linen object-cover" width={84} height={84} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-display-soft text-[1.02rem] font-semibold leading-snug text-espresso">{p.name}</p>
                  <p className="shrink-0 text-[14.5px] font-bold tabular-nums text-espresso">{p.price == null ? 'Sob consulta' : money(p.price * l.qty)}</p>
                </div>
                <ul className="mt-1 space-y-0.5 text-[12.5px] leading-snug text-muted-foreground">
                  {occasion && <li>Ocasião: {occasion}</li>}
                  {design ? (
                    <li className="line-clamp-2">
                      Cartão “{design.title}”{l.card?.message ? `: ${l.card.message}` : ''}
                    </li>
                  ) : (
                    <li>Sem cartão</li>
                  )}
                  {l.extras.length > 0 && <li>+ {l.extras.map((x) => EXTRAS.find((e) => e.id === x)?.label).join(', ')} (a confirmar)</li>}
                  {l.notes && <li className="line-clamp-1">Obs.: {l.notes}</li>}
                  {!p.available && <li className="font-semibold text-destructive">Indisponível hoje: a loja vai sugerir uma troca.</li>}
                </ul>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <Stepper size="sm" value={l.qty} min={1} onChange={(q) => setQty(l.key, q)} label={`Quantidade de ${p.name}`} />
                  <div className="flex items-center">
                    <Button variant="ghost" size="sm" className="px-3 text-cocoa" onClick={() => edit(row)}>
                      <Pencil className="size-3.5" />
                      Editar
                    </Button>
                    <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" aria-label={`Remover ${p.name}`} onClick={() => remove(l.key)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        onClick={() => {
          setOpen(false)
          window.setTimeout(() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }), 300)
        }}
        className="mt-2 w-full rounded-2xl border border-dashed border-caramel/50 py-3 text-sm font-semibold text-caramel-ink transition hover:bg-accent/50"
      >
        + Adicionar outra cesta
      </button>
    </>
  )
}

function DeliveryStep({ errors }: { errors: Errors }) {
  const c = useCart((s) => s.checkout)
  const set = useCart((s) => s.setCheckout)
  const today = todayISO(0)
  const tomorrow = todayISO(1)
  const custom = c.date && c.date !== today && c.date !== tomorrow
  const err = (k: keyof Checkout) => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `co-${k}-erro` } : {})

  return (
    <div className="grid gap-5 pt-3">
      <Field label="Quem vai receber?" htmlFor="co-recipientName" error={errors.recipientName}>
        <Input id="co-recipientName" autoComplete="off" value={c.recipientName} onChange={(e) => set({ recipientName: e.target.value })} placeholder="Nome de quem recebe" {...err('recipientName')} />
      </Field>
      <Field label="Telefone de quem recebe" optional htmlFor="co-recipientPhone" error={errors.recipientPhone} hint="Só usamos se precisar achar o endereço.">
        <Input id="co-recipientPhone" inputMode="tel" autoComplete="off" value={c.recipientPhone} onChange={(e) => set({ recipientPhone: maskPhone(e.target.value) })} placeholder="(62) 99999-9999" {...err('recipientPhone')} />
      </Field>

      <Field label="Quando?" htmlFor="co-date" error={errors.date}>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Dia da entrega">
          <Chip selected={c.date === today} onClick={() => set({ date: today })} hint={dateLabel(today)}>
            Hoje
          </Chip>
          <Chip selected={c.date === tomorrow} onClick={() => set({ date: tomorrow })} hint={dateLabel(tomorrow)}>
            Amanhã
          </Chip>
          <label
            className={cn(
              'relative inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[13.5px] font-semibold transition focus-within:ring-[3px] focus-within:ring-ring/30',
              custom ? 'border-espresso bg-espresso text-cream' : 'border-border bg-card text-cocoa hover:border-caramel/70',
            )}
          >
            <CalendarDays className="size-4" />
            {custom ? dateLabel(c.date) : 'Outra data'}
            <input
              id="co-date"
              type="date"
              min={today}
              value={c.date}
              onChange={(e) => set({ date: e.target.value })}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Escolher outra data"
              {...err('date')}
            />
          </label>
        </div>
      </Field>

      <Field label="Período" error={errors.period}>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Período da entrega" id="co-period" tabIndex={-1}>
          {PERIODS.map((p) => (
            <Chip key={p.id} selected={c.period === p.id} onClick={() => set({ period: p.id })} hint={p.hint} className="justify-between rounded-2xl py-2">
              {p.label}
            </Chip>
          ))}
        </div>
      </Field>

      <Field label="Cidade">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Cidade">
          {CITIES.map((city) => (
            <Chip key={city} selected={c.city === city} onClick={() => set({ city })}>
              {city}
            </Chip>
          ))}
        </div>
      </Field>

      <div className="grid gap-5 sm:grid-cols-[1fr_1.4fr]">
        <Field label="Bairro" htmlFor="co-district" error={errors.district}>
          <Input id="co-district" value={c.district} onChange={(e) => set({ district: e.target.value })} placeholder="Ex.: Setor Bueno" {...err('district')} />
        </Field>
        <Field label="Endereço" htmlFor="co-address" error={errors.address}>
          <Input id="co-address" value={c.address} onChange={(e) => set({ address: e.target.value })} placeholder="Rua, número, apto/casa" {...err('address')} />
        </Field>
      </div>
      <Field label="Ponto de referência" optional htmlFor="co-reference">
        <Input id="co-reference" value={c.reference} onChange={(e) => set({ reference: e.target.value })} placeholder="Ex.: portão azul, perto da padaria" />
      </Field>

      <label className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-4 py-3.5">
        <span>
          <span className="block text-sm font-semibold text-espresso">É surpresa?</span>
          <span className="block text-[12.5px] text-muted-foreground">A loja não avisa a pessoa antes da entrega.</span>
        </span>
        <Switch checked={c.surprise} onCheckedChange={(surprise) => set({ surprise })} aria-label="Entrega surpresa" />
      </label>
    </div>
  )
}

function DetailsStep({ errors, rows, subtotal, hasQuote }: { errors: Errors; rows: Row[]; subtotal: number; hasQuote: boolean }) {
  const c = useCart((s) => s.checkout)
  const set = useCart((s) => s.setCheckout)
  const period = PERIODS.find((p) => p.id === c.period)
  const err = (k: keyof Checkout) => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `co-${k}-erro` } : {})

  return (
    <div className="grid gap-5 pt-3">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Seu nome" htmlFor="co-customerName" error={errors.customerName}>
          <Input id="co-customerName" autoComplete="name" value={c.customerName} onChange={(e) => set({ customerName: e.target.value })} placeholder="Como te chamamos" {...err('customerName')} />
        </Field>
        <Field label="Seu WhatsApp" htmlFor="co-customerPhone" error={errors.customerPhone}>
          <Input id="co-customerPhone" inputMode="tel" autoComplete="tel-national" value={c.customerPhone} onChange={(e) => set({ customerPhone: maskPhone(e.target.value) })} placeholder="(62) 99999-9999" {...err('customerPhone')} />
        </Field>
      </div>

      <Field label="Forma de pagamento" optional hint="A loja confirma no WhatsApp.">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Forma de pagamento">
          {PAYMENTS.map((pay) => (
            <Chip key={pay} selected={c.payment === pay} onClick={() => set({ payment: c.payment === pay ? '' : pay })}>
              {pay}
            </Chip>
          ))}
        </div>
      </Field>

      <Field label="Algo mais para a loja?" optional htmlFor="co-notes">
        <Textarea id="co-notes" rows={2} maxLength={300} value={c.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Ex.: entregar na portaria, ligar antes de sair…" />
      </Field>

      <div className="rounded-2xl border border-border bg-card p-4">
        <p className="text-[13px] font-bold text-espresso">Resumo do pedido</p>
        <ul className="mt-2.5 space-y-1.5 text-[13.5px] text-cocoa">
          {rows.map(({ line, product }) => (
            <li key={line.key} className="flex justify-between gap-3">
              <span className="min-w-0 truncate">
                {line.qty}× {product.name}
              </span>
              <span className="shrink-0 tabular-nums">{priceLabel(product.price == null ? null : product.price * line.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="my-3 h-px bg-border" />
        <dl className="grid gap-1.5 text-[13px]">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Para</dt>
            <dd className="text-right font-medium text-espresso">{c.recipientName}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Quando</dt>
            <dd className="text-right font-medium text-espresso">
              {c.date ? dateLabel(c.date) : 'a combinar'}
              {period ? ` · ${period.label}` : ''}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Onde</dt>
            <dd className="text-right font-medium text-espresso">
              {c.district}, {c.city}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Entrega</dt>
            <dd className="text-right font-medium text-espresso">a confirmar pela loja</dd>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-[14px]">
            <dt className="font-semibold text-espresso">Subtotal</dt>
            <dd className="text-right font-bold tabular-nums text-espresso">
              {money(subtotal)}
              {hasQuote ? ' + sob consulta' : ''}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
