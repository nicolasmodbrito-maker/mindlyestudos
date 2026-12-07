import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { City, ExtraId, OccasionId, Payment, PeriodId } from '@/data/catalog'

export type CardChoice = { designId: string; message: string; to: string; from: string }

export type LineCustom = {
  occasion?: OccasionId
  card: CardChoice | null
  extras: ExtraId[]
  notes: string
}

export type CartLine = LineCustom & { key: string; productId: string; qty: number }

export type Checkout = {
  recipientName: string
  recipientPhone: string
  date: string
  period: PeriodId | ''
  city: City
  district: string
  address: string
  reference: string
  surprise: boolean
  customerName: string
  customerPhone: string
  payment: Payment | ''
  notes: string
}

export const EMPTY_CHECKOUT: Checkout = {
  recipientName: '',
  recipientPhone: '',
  date: '',
  period: '',
  city: 'Goiânia',
  district: '',
  address: '',
  reference: '',
  surprise: true,
  customerName: '',
  customerPhone: '',
  payment: '',
  notes: '',
}

export const EMPTY_CUSTOM: LineCustom = { card: null, extras: [], notes: '' }

type CartState = {
  lines: CartLine[]
  checkout: Checkout
  /** A card written in the card studio, offered when a basket is customised. */
  cardDraft: CardChoice | null
  open: boolean
  add: (productId: string, custom?: Partial<LineCustom>, qty?: number) => string
  update: (key: string, patch: Partial<LineCustom>) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
  setCheckout: (patch: Partial<Checkout>) => void
  setCardDraft: (card: CardChoice | null) => void
  setOpen: (open: boolean) => void
}

const newKey = () => Math.random().toString(36).slice(2, 10)

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      checkout: EMPTY_CHECKOUT,
      cardDraft: null,
      open: false,
      add: (productId, custom, qty = 1) => {
        const key = newKey()
        set((s) => ({ lines: [...s.lines, { ...EMPTY_CUSTOM, ...custom, key, productId, qty }] }))
        return key
      },
      update: (key, patch) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, ...patch } : l)) })),
      setQty: (key, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.key !== key) : s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, 20) } : l)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      setCheckout: (patch) => set((s) => ({ checkout: { ...s.checkout, ...patch } })),
      setCardDraft: (cardDraft) => set({ cardDraft }),
      setOpen: (open) => set({ open }),
    }),
    {
      name: 'doce-amor:cart',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines, checkout: s.checkout, cardDraft: s.cardDraft }),
    },
  ),
)

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0)
