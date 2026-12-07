const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** R$ 198,00 (keeps the no-break space so the price never wraps). */
export const money = (value: number) => brl.format(value)

export const priceLabel = (value: number | null) => (value == null ? 'Sob consulta' : money(value))

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })

/** "2026-12-14" -> "seg., 14/12" (parsed as a local date, no timezone drift). */
export function dateLabel(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  const date = new Date(y, m - 1, d)
  return `${weekday.format(date)} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`
}

/** Today as YYYY-MM-DD in the visitor's own timezone. */
export function todayISO(offsetDays = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Brazilian phone mask while typing: (62) 99999-9999. */
export function maskPhone(raw: string) {
  const d = raw.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export const phoneDigits = (masked: string) => masked.replace(/\D/g, '')

export const isPhone = (masked: string) => phoneDigits(masked).length >= 10

/** Time like "08:42" and a relative day word for the panel. */
export function whenLabel(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const diff = Math.round((today - day) / 86_400_000)
  if (diff === 0) return `hoje, ${time}`
  if (diff === 1) return `ontem, ${time}`
  return `${date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}, ${time}`
}
