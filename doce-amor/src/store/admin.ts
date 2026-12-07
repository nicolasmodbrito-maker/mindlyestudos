import { useMemo } from 'react'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { PRODUCTS, type Product } from '@/data/catalog'

export type ProductOverride = { price?: number | null; available?: boolean }

type AdminState = {
  overrides: Record<string, ProductOverride>
  sound: boolean
  notify: boolean
  setOverride: (id: string, patch: ProductOverride) => void
  resetOverrides: () => void
  setSound: (on: boolean) => void
  setNotify: (on: boolean) => void
}

export const useAdmin = create<AdminState>()(
  persist(
    (set) => ({
      overrides: {},
      sound: true,
      notify: false,
      setOverride: (id, patch) =>
        set((s) => ({ overrides: { ...s.overrides, [id]: { ...s.overrides[id], ...patch } } })),
      resetOverrides: () => set({ overrides: {} }),
      setSound: (sound) => set({ sound }),
      setNotify: (notify) => set({ notify }),
    }),
    { name: 'doce-amor:admin', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
)

export type LiveProduct = Product & { available: boolean }

/** The catalog as the shop has set it today (price changes, sold-out pieces). */
export function useProducts(): LiveProduct[] {
  const overrides = useAdmin((s) => s.overrides)
  return useMemo(
    () =>
      PRODUCTS.map((p) => {
        const o = overrides[p.id]
        return {
          ...p,
          price: o && o.price !== undefined ? o.price : p.price,
          available: o?.available ?? true,
        }
      }),
    [overrides],
  )
}

export function useProduct(id: string | null | undefined) {
  const all = useProducts()
  return id ? all.find((p) => p.id === id) : undefined
}
