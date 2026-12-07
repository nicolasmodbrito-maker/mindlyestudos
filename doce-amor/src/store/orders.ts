import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { ExtraId, OccasionId } from '@/data/catalog'
import { todayISO } from '@/lib/format'
import type { CardChoice, Checkout } from './cart'
import { EMPTY_CHECKOUT } from './cart'

export type OrderStatus = 'novo' | 'confirmado' | 'producao' | 'saiu' | 'entregue'

export const STATUS_FLOW: { id: OrderStatus; label: string }[] = [
  { id: 'novo', label: 'Novo' },
  { id: 'confirmado', label: 'Confirmado' },
  { id: 'producao', label: 'Em produção' },
  { id: 'saiu', label: 'Saiu para entrega' },
  { id: 'entregue', label: 'Entregue' },
]

export type OrderLine = {
  productId: string
  name: string
  price: number | null
  qty: number
  occasion?: OccasionId
  card: CardChoice | null
  extras: ExtraId[]
  notes: string
}

export type Order = {
  id: string
  createdAt: string
  lines: OrderLine[]
  subtotal: number
  hasQuote: boolean
  checkout: Checkout
  status: OrderStatus
  seen: boolean
  demo?: boolean
}

type OrdersState = {
  orders: Order[]
  place: (order: Order) => void
  setStatus: (id: string, status: OrderStatus) => void
  markAllSeen: () => void
  markSeen: (id: string) => void
  remove: (id: string) => void
  clearDemo: () => void
  seedDemo: () => void
}

/** One channel for every open tab: the shop's panel hears new orders at once. */
export const channel: BroadcastChannel | null =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('doce-amor') : null

export function newOrderId() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `DA-${pad(d.getDate())}${pad(d.getMonth() + 1)}-${Math.floor(1000 + Math.random() * 9000)}`
}

export const useOrders = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      place: (order) => {
        set((s) => ({ orders: [order, ...s.orders] }))
        channel?.postMessage({ type: 'order', id: order.id })
      },
      setStatus: (id, status) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, status, seen: true } : o)) })),
      markAllSeen: () => set((s) => ({ orders: s.orders.map((o) => (o.seen ? o : { ...o, seen: true })) })),
      markSeen: (id) => set((s) => ({ orders: s.orders.map((o) => (o.id === id && !o.seen ? { ...o, seen: true } : o)) })),
      remove: (id) => set((s) => ({ orders: s.orders.filter((o) => o.id !== id) })),
      clearDemo: () => set((s) => ({ orders: s.orders.filter((o) => !o.demo) })),
      seedDemo: () => set((s) => ({ orders: [...s.orders.filter((o) => !o.demo), ...demoOrders()] })),
    }),
    { name: 'doce-amor:orders', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
)

// Orders placed in another tab land in localStorage; pick them up here too.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'doce-amor:orders') void useOrders.persist.rehydrate()
  })
}

/** Sample orders so the panel can be explored before the first real one. */
function demoOrders(): Order[] {
  const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()
  const base = (over: Partial<Checkout>): Checkout => ({ ...EMPTY_CHECKOUT, ...over })
  return [
    {
      id: 'DA-EX-0412',
      createdAt: hoursAgo(1.2),
      demo: true,
      seen: false,
      status: 'novo',
      subtotal: 239,
      hasQuote: false,
      lines: [
        {
          productId: 'cafe-feliz-aniversario',
          name: 'Café Feliz aniversário',
          price: 239,
          qty: 1,
          occasion: 'aniversario',
          card: { designId: 'aniversario', message: 'Feliz aniversário, mãe! Que o seu dia seja tão doce quanto você.', to: 'Dona Lúcia', from: 'Rafa e Bia' },
          extras: ['balao'],
          notes: '',
        },
      ],
      checkout: base({
        recipientName: 'Lúcia (exemplo)',
        date: todayISO(1),
        period: 'cedinho',
        district: 'Setor Bueno',
        address: 'Rua de exemplo, 100',
        customerName: 'Rafaela (exemplo)',
        customerPhone: '(62) 90000-0000',
        payment: 'Pix',
      }),
    },
    {
      id: 'DA-EX-0408',
      createdAt: hoursAgo(5),
      demo: true,
      seen: true,
      status: 'producao',
      subtotal: 409,
      hasQuote: false,
      lines: [
        { productId: 'cafe-especial-flor', name: 'Café especial com flor', price: 198, qty: 1, occasion: 'amor', card: { designId: 'te-amo', message: 'Bom dia, meu amor! Três anos ao seu lado e ainda é o meu lugar favorito.', to: 'Gabi', from: 'Léo' }, extras: [], notes: 'Sem lactose, por favor.' },
        { productId: 'te-amo', name: 'Te amo', price: 210, qty: 1, occasion: 'amor', card: null, extras: [], notes: '' },
      ],
      checkout: base({
        recipientName: 'Gabriela (exemplo)',
        date: todayISO(0),
        period: 'manha',
        city: 'Águas Lindas de Goiás',
        district: 'Jardim Brasília',
        address: 'Quadra de exemplo, casa 7',
        customerName: 'Leonardo (exemplo)',
        customerPhone: '(61) 90000-0000',
        payment: 'Cartão',
      }),
    },
    {
      id: 'DA-EX-0397',
      createdAt: hoursAgo(26),
      demo: true,
      seen: true,
      status: 'entregue',
      subtotal: 298,
      hasQuote: false,
      lines: [
        { productId: 'cesta-familia', name: 'Cesta Família', price: 298, qty: 1, occasion: 'maes', card: { designId: 'maes', message: 'Para a melhor mãe do mundo, com todo o nosso amor.', to: 'Mãe', from: 'Seus filhos' }, extras: [], notes: '' },
      ],
      checkout: base({
        recipientName: 'Marta (exemplo)',
        date: todayISO(-1),
        period: 'cedinho',
        district: 'Jardim Goiás',
        address: 'Avenida de exemplo, 55',
        customerName: 'Paulo (exemplo)',
        customerPhone: '(62) 90000-0001',
        payment: 'Pix',
      }),
    },
  ]
}
