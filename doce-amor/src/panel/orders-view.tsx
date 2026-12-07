import { CalendarDays, Check, CheckCheck, ChevronDown, Copy, Gift, MapPin, PenLine, Phone, Trash2, User } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { WhatsAppIcon } from '@/components/brand/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EXTRAS, OCCASIONS, PERIODS } from '@/data/catalog'
import { cardById } from '@/data/cards'
import { dateLabel, money, priceLabel, todayISO, whenLabel } from '@/lib/format'
import { cn } from '@/lib/utils'
import { orderMessage, statusMessage, waLinkToClient } from '@/lib/whatsapp'
import { STATUS_FLOW, useOrders, type Order, type OrderStatus } from '@/store/orders'

const NEXT_ACTION: Partial<Record<OrderStatus, string>> = {
  novo: 'Confirmar pedido',
  confirmado: 'Começar a montar',
  producao: 'Saiu para entrega',
  saiu: 'Marcar como entregue',
}

const SHORT: Record<OrderStatus, string> = {
  novo: 'Novo',
  confirmado: 'Confirmado',
  producao: 'Montando',
  saiu: 'A caminho',
  entregue: 'Entregue',
}

type Filter = 'todos' | 'novos' | 'andamento' | 'entregues'
const FILTERS: { id: Filter; label: string; test: (o: Order) => boolean }[] = [
  { id: 'todos', label: 'Todos', test: () => true },
  { id: 'novos', label: 'Novos', test: (o) => o.status === 'novo' },
  { id: 'andamento', label: 'Em andamento', test: (o) => o.status === 'confirmado' || o.status === 'producao' || o.status === 'saiu' },
  { id: 'entregues', label: 'Entregues', test: (o) => o.status === 'entregue' },
]

const wholeReais = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })

/** Headline numbers for the day: value + a short line of context. */
export function Kpis({ orders }: { orders: Order[] }) {
  const today = todayISO(0)
  const open = orders.filter((o) => o.status !== 'entregue')
  const openTotal = open.reduce((sum, o) => sum + o.subtotal, 0)
  const tiles: { label: string; value: string; unit?: string; title?: string; note: string }[] = [
    { label: 'Pedidos novos', value: String(orders.filter((o) => o.status === 'novo').length), note: 'aguardando confirmação' },
    { label: 'Em andamento', value: String(orders.filter((o) => FILTERS[2]!.test(o)).length), note: 'confirmados, montando ou a caminho' },
    { label: 'Entregas para hoje', value: String(open.filter((o) => o.checkout.date === today).length), note: dateLabel(today) },
    { label: 'Em pedidos abertos', value: wholeReais.format(Math.round(openTotal)), unit: 'R$', title: money(openTotal), note: 'subtotal, sem taxa de entrega' },
  ]
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.label} className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <dt className="text-[13px] font-semibold text-cocoa">{t.label}</dt>
          <dd title={t.title} className="mt-2 flex items-baseline gap-1 whitespace-nowrap text-[1.75rem] font-semibold leading-none tracking-[-0.02em] text-espresso sm:text-[2rem]">
            {t.unit && <span className="text-[0.5em] tracking-normal text-cocoa">{t.unit}</span>}
            {t.value}
          </dd>
          <dd className="mt-2 text-[12px] leading-snug text-muted-foreground">{t.note}</dd>
        </div>
      ))}
    </dl>
  )
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const label = SHORT[status]
  if (status === 'novo')
    return (
      <Badge variant="love" className="gap-1.5">
        <span className="size-1.5 rounded-full bg-white" />
        {label}
      </Badge>
    )
  if (status === 'entregue')
    return (
      <Badge variant="success">
        <Check />
        {label}
      </Badge>
    )
  return <Badge variant="secondary">{label}</Badge>
}

/** The five stages as a track; any stage can be chosen to correct a mistake. */
function StatusTrack({ value, onChange }: { value: OrderStatus; onChange: (s: OrderStatus) => void }) {
  const index = STATUS_FLOW.findIndex((s) => s.id === value)
  return (
    <div role="radiogroup" aria-label="Etapa do pedido" className="grid grid-cols-5 gap-1">
      {STATUS_FLOW.map((s, i) => (
        <button
          key={s.id}
          type="button"
          role="radio"
          aria-checked={s.id === value}
          aria-label={s.label}
          onClick={() => onChange(s.id)}
          className="group grid justify-items-center gap-1.5"
        >
          <span className={cn('h-1.5 w-full rounded-full transition-colors', i <= index ? 'bg-caramel' : 'bg-espresso/10 group-hover:bg-espresso/20')} />
          <span className={cn('whitespace-nowrap text-[10px] font-semibold tracking-[-0.01em] min-[400px]:text-[10.5px] sm:text-[11px]', i === index ? 'text-espresso' : 'text-muted-foreground')}>{SHORT[s.id]}</span>
        </button>
      ))}
    </div>
  )
}

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-[13.5px] leading-snug text-cocoa">
      <span className="mt-0.5 shrink-0 text-caramel [&_svg]:size-4">{icon}</span>
      <span className="min-w-0">{children}</span>
    </p>
  )
}

function OrderCard({ order }: { order: Order }) {
  const [open, setOpen] = useState(false)
  const setStatus = useOrders((s) => s.setStatus)
  const remove = useOrders((s) => s.remove)
  const markSeen = useOrders((s) => s.markSeen)
  const c = order.checkout
  const period = PERIODS.find((p) => p.id === c.period)
  const next = NEXT_ACTION[order.status]
  const nextStatus = STATUS_FLOW[STATUS_FLOW.findIndex((s) => s.id === order.status) + 1]
  const statusLabel = STATUS_FLOW.find((s) => s.id === order.status)?.label ?? ''
  const isToday = c.date === todayISO(0)

  const change = (s: OrderStatus) => {
    setStatus(order.id, s)
    toast.success(`${order.id}: ${STATUS_FLOW.find((x) => x.id === s)?.label}`, { description: 'Avise o cliente pelo WhatsApp, se quiser.' })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage(order))
      toast.success('Resumo copiado')
    } catch {
      toast.error('Não foi possível copiar neste navegador')
    }
  }

  return (
    <article
      className={cn('rounded-[1.4rem] border bg-card p-4 transition-shadow sm:p-5', order.seen ? 'border-border' : 'border-love/35 shadow-[0_0_0_4px_rgba(179,38,46,.07)]')}
      onClick={() => !order.seen && markSeen(order.id)}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-bold text-espresso">
            {order.id}
            {order.demo && <Badge variant="outline">Exemplo</Badge>}
            {isToday && order.status !== 'entregue' && <Badge variant="gold">Hoje</Badge>}
          </p>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            Recebido {whenLabel(order.createdAt)} · {c.customerName || 'cliente'}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <ul className="mt-3.5 space-y-1">
        {order.lines.map((l, i) => (
          <li key={i} className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="min-w-0 font-semibold text-espresso">
              {l.qty}× {l.name}
            </span>
            <span className="shrink-0 tabular-nums text-cocoa">{priceLabel(l.price == null ? null : l.price * l.qty)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
        <Row icon={<CalendarDays />}>
          {c.date ? dateLabel(c.date) : 'Data a combinar'}
          {period ? ` · ${period.label} (${period.hint})` : ''}
        </Row>
        <Row icon={<MapPin />}>
          {c.district ? `${c.district}, ` : ''}
          {c.city}
        </Row>
      </div>

      <div className="mt-4">
        <StatusTrack value={order.status} onChange={change} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {next && nextStatus && (
          <Button size="sm" onClick={() => change(nextStatus.id)}>
            {next}
          </Button>
        )}
        {c.customerPhone && (
          <Button variant="whatsapp" size="sm" asChild>
            <a href={waLinkToClient(c.customerPhone, statusMessage(order, statusLabel))} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={15} />
              Avisar cliente
            </a>
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="ml-auto"
        >
          {open ? 'Menos' : 'Detalhes'}
          <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
        </Button>
      </div>

      {open && (
        <div className="mt-4 grid gap-4 border-t border-border pt-4">
          {order.lines.map((l, i) => {
            const design = l.card ? cardById(l.card.designId) : undefined
            return (
              <div key={i} className="rounded-xl bg-secondary/50 p-3.5">
                <p className="font-semibold text-espresso">
                  {l.qty}× {l.name}
                </p>
                <div className="mt-2 grid gap-1.5">
                  {l.occasion && <Row icon={<Gift />}>Ocasião: {OCCASIONS.find((o) => o.id === l.occasion)?.label}</Row>}
                  {l.card ? (
                    <Row icon={<PenLine />}>
                      Cartão “{design?.title ?? 'personalizado'}”
                      {l.card.message && <span className="mt-1 block font-display italic text-espresso">“{l.card.message}”</span>}
                      {(l.card.to || l.card.from) && (
                        <span className="mt-1 block text-[12.5px] text-muted-foreground">
                          {[l.card.to && `Para: ${l.card.to}`, l.card.from && `De: ${l.card.from}`].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </Row>
                  ) : (
                    <Row icon={<PenLine />}>Sem cartão</Row>
                  )}
                  {l.extras.length > 0 && <Row icon={<Gift />}>Adicionais: {l.extras.map((x) => EXTRAS.find((e) => e.id === x)?.label).join(', ')}</Row>}
                  {l.notes && <Row icon={<PenLine />}>Obs.: {l.notes}</Row>}
                </div>
              </div>
            )
          })}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid content-start gap-1.5">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-caramel-ink">Entrega</p>
              <Row icon={<User />}>
                {c.recipientName}
                {c.recipientPhone ? ` · ${c.recipientPhone}` : ''}
              </Row>
              <Row icon={<MapPin />}>
                {c.address}
                {c.district ? ` — ${c.district}` : ''}, {c.city}
                {c.reference && <span className="block text-[12.5px] text-muted-foreground">Ref.: {c.reference}</span>}
              </Row>
              <Row icon={<Gift />}>{c.surprise ? 'É surpresa: não avisar antes' : 'Não é surpresa'}</Row>
            </div>
            <div className="grid content-start gap-1.5">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-caramel-ink">Cliente</p>
              <Row icon={<User />}>{c.customerName}</Row>
              <Row icon={<Phone />}>{c.customerPhone}</Row>
              {c.payment && <Row icon={<Check />}>Pagamento: {c.payment}</Row>}
              {c.notes && <Row icon={<PenLine />}>Obs.: {c.notes}</Row>}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-accent/50 px-3.5 py-3">
            <span className="text-sm text-cocoa">
              Subtotal{order.hasQuote ? ' + itens sob consulta' : ''}
            </span>
            <span className="font-bold text-espresso">{money(order.subtotal)}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={copy}>
              <Copy className="size-3.5" />
              Copiar resumo
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => {
                remove(order.id)
                toast('Pedido removido', { description: order.id })
              }}
            >
              <Trash2 className="size-3.5" />
              Excluir
            </Button>
          </div>
        </div>
      )}
    </article>
  )
}

export function OrdersView({ orders }: { orders: Order[] }) {
  const [filter, setFilter] = useState<Filter>('todos')
  const markAllSeen = useOrders((s) => s.markAllSeen)
  const unseen = orders.filter((o) => !o.seen).length
  const shown = useMemo(() => orders.filter(FILTERS.find((f) => f.id === filter)!.test), [orders, filter])

  return (
    <section aria-label="Pedidos" className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Filtrar pedidos">
          {FILTERS.map((f) => {
            const n = orders.filter(f.test).length
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition',
                  filter === f.id ? 'border-espresso bg-espresso text-cream' : 'border-border bg-card text-cocoa hover:border-caramel/60',
                )}
              >
                {f.label}
                <span className={cn('text-[11.5px]', filter === f.id ? 'text-cream/70' : 'text-muted-foreground')}>{n}</span>
              </button>
            )
          })}
        </div>
        {unseen > 0 ? (
          <Button variant="ghost" size="sm" className="ml-auto" onClick={markAllSeen}>
            <CheckCheck className="size-4" />
            Marcar {unseen} como visto{unseen > 1 ? 's' : ''}
          </Button>
        ) : (
          <span className="ml-auto inline-flex h-9 items-center gap-1.5 px-3 text-[13px] font-semibold text-muted-foreground">
            <CheckCheck className="size-4" />
            Tudo visto
          </span>
        )}
      </div>

      {shown.length ? (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {shown.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      ) : (
        <div className="grid place-items-center rounded-[1.4rem] border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <p className="font-display-soft text-xl text-espresso">Nenhum pedido aqui</p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">Quando um cliente enviar um pedido pelo site, ele aparece nesta lista com um aviso sonoro.</p>
        </div>
      )}
    </section>
  )
}
