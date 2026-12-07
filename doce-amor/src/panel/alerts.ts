import { toast } from 'sonner'
import { PERIODS } from '@/data/catalog'
import { dateLabel } from '@/lib/format'
import { useAdmin } from '@/store/admin'
import type { Order } from '@/store/orders'

/**
 * New-order alerts for the shop: a soft two-note chime, a system notification
 * (desktop browsers) and a toast. The chime needs one user gesture first, which
 * the PIN screen provides.
 */

let audio: AudioContext | null = null

export function unlockAudio() {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
  } catch {
    audio = null
  }
}

export function chime() {
  try {
    audio ??= new AudioContext()
    const ctx = audio
    if (ctx.state === 'suspended') void ctx.resume()
    const start = ctx.currentTime + 0.02
    ;[880, 1318.51, 1760].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = start + i * 0.14
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(i === 2 ? 0.08 : 0.16, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 1.2)
    })
  } catch {
    /* no audio on this device */
  }
}

export type NotifyState = 'granted' | 'denied' | 'default' | 'unsupported'

export function notifyState(): NotifyState {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
  return Notification.permission
}

export async function askNotifications(): Promise<NotifyState> {
  if (notifyState() === 'unsupported') return 'unsupported'
  if (Notification.permission !== 'default') return Notification.permission
  try {
    return await Notification.requestPermission()
  } catch {
    return 'denied'
  }
}

export function orderSummary(order: Order) {
  const items = order.lines.map((l) => `${l.qty}× ${l.name}`).join(', ')
  const c = order.checkout
  const period = PERIODS.find((p) => p.id === c.period)?.label.toLowerCase()
  const when = [c.date ? dateLabel(c.date) : '', period].filter(Boolean).join(', ')
  return `${items}${c.recipientName ? ` · para ${c.recipientName}` : ''}${when ? ` · ${when}` : ''}`
}

function systemNotification(order: Order) {
  if (notifyState() !== 'granted') return
  try {
    const n = new Notification(`Novo pedido ${order.id}`, { body: orderSummary(order), tag: order.id, icon: './favicon.svg' })
    n.onclick = () => {
      window.focus()
      n.close()
    }
  } catch {
    /* mobile browsers only notify through a service worker */
  }
}

export function alertNewOrder(order: Order) {
  const { sound, notify } = useAdmin.getState()
  if (sound) chime()
  if (notify) systemNotification(order)
  toast.success(`Novo pedido ${order.id}`, { description: orderSummary(order), duration: 8000 })
}
