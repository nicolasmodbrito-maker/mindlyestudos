import { create } from 'zustand'

type UiState = {
  /** Product open in the detail sheet. */
  productId: string | null
  /** Cart line being edited in the detail sheet (instead of a new one). */
  editKey: string | null
  searchOpen: boolean
  /** Order just sent to WhatsApp, for the thank-you dialog. */
  sentOrderId: string | null
  sentLink: string | null
  openProduct: (id: string, editKey?: string | null) => void
  closeProduct: () => void
  setSearch: (open: boolean) => void
  setSent: (id: string | null, link?: string | null) => void
}

export const useUi = create<UiState>()((set) => ({
  productId: null,
  editKey: null,
  searchOpen: false,
  sentOrderId: null,
  sentLink: null,
  openProduct: (productId, editKey = null) => set({ productId, editKey }),
  closeProduct: () => set({ productId: null, editKey: null }),
  setSearch: (searchOpen) => set({ searchOpen }),
  setSent: (sentOrderId, sentLink = null) => set({ sentOrderId, sentLink }),
}))
