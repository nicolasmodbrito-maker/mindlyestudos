import { EXTRAS, OCCASIONS, PERIODS, type Product } from '@/data/catalog'
import { cardById } from '@/data/cards'
import { STORE } from '@/data/store-info'
import type { Order } from '@/store/orders'
import { dateLabel, money, phoneDigits, priceLabel } from './format'

/** wa.me link to the shop, with an optional ready-made message. */
export function waLink(text?: string) {
  return `https://wa.me/${STORE.whatsappId}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

/** wa.me link to a client (Brazilian number typed as (62) 99999-9999). */
export function waLinkToClient(masked: string, text?: string) {
  const digits = phoneDigits(masked)
  const full = digits.startsWith('55') && digits.length > 11 ? digits : `55${digits}`
  return `https://wa.me/${full}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

export const GREETING = 'Olá, Doce Amor! Vim pelo site e quero montar um presente especial.'

export const productQuestion = (p: Pick<Product, 'name' | 'price'>) =>
  `Olá, Doce Amor! Vi no site a cesta "${p.name}" (${priceLabel(p.price)}) e quero tirar uma dúvida.`

export const quoteRequest = (p: Pick<Product, 'name'>) =>
  `Olá, Doce Amor! Vi no site "${p.name}" e gostaria de um orçamento.`

const extraLabel = (id: string) => EXTRAS.find((e) => e.id === id)?.label ?? id
const occasionLabel = (id?: string) => OCCASIONS.find((o) => o.id === id)?.label

/** The order as one tidy WhatsApp message (uses WhatsApp *bold* and _italic_). */
export function orderMessage(order: Order) {
  const c = order.checkout
  const out: string[] = []
  out.push('Olá, Doce Amor! 💛 Quero fazer este pedido pelo site:')
  out.push('')
  out.push(`*Pedido ${order.id}*`)

  for (const l of order.lines) {
    out.push('')
    const price = l.price == null ? 'sob consulta' : money(l.price * l.qty)
    out.push(`*${l.qty}x ${l.name}* — ${price}`)
    const occ = occasionLabel(l.occasion)
    if (occ) out.push(`   Ocasião: ${occ}`)
    if (l.card) {
      const design = cardById(l.card.designId)
      out.push(`   Cartão "${design?.title ?? 'Personalizado'}"`)
      if (l.card.message.trim()) out.push(`   Mensagem: "${l.card.message.trim()}"`)
      const names = [l.card.to && `Para: ${l.card.to}`, l.card.from && `De: ${l.card.from}`].filter(Boolean)
      if (names.length) out.push(`   ${names.join(' · ')}`)
    }
    if (l.extras.length) out.push(`   Adicionais: ${l.extras.map(extraLabel).join(', ')}`)
    if (l.notes.trim()) out.push(`   Obs.: ${l.notes.trim()}`)
  }

  out.push('')
  out.push(`*Subtotal:* ${money(order.subtotal)}${order.hasQuote ? ' + itens sob consulta' : ''}`)
  out.push('_Taxa de entrega e adicionais a confirmar._')

  out.push('')
  out.push('*Entrega*')
  out.push(`Para: ${c.recipientName}${c.recipientPhone ? ` · ${c.recipientPhone}` : ''}`)
  const period = PERIODS.find((p) => p.id === c.period)
  out.push(`Quando: ${c.date ? dateLabel(c.date) : 'a combinar'}${period ? ` · ${period.label} (${period.hint})` : ''}`)
  out.push(`Onde: ${c.address}${c.district ? ` — ${c.district}` : ''}, ${c.city}`)
  if (c.reference.trim()) out.push(`Referência: ${c.reference.trim()}`)
  out.push(c.surprise ? 'É surpresa: sim, não avisar antes 🤫' : 'É surpresa: não')

  out.push('')
  out.push('*Meus dados*')
  out.push(`${c.customerName} · ${c.customerPhone}`)
  if (c.payment) out.push(`Pagamento: ${c.payment}`)
  if (c.notes.trim()) out.push(`Obs.: ${c.notes.trim()}`)

  return out.join('\n')
}

/** Message the shop sends back to a client from the panel. */
export const statusMessage = (order: Order, status: string) =>
  `Olá, ${order.checkout.customerName.split(' ')[0]}! Aqui é da Doce Amor 💛 Seu pedido ${order.id} está: *${status}*.`
