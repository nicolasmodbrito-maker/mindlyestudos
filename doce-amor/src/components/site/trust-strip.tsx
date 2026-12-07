import { Clock3, Gift, Heart, MapPin, PenLine } from 'lucide-react'
import type { ReactNode } from 'react'
import { InstagramIcon, StarIcon } from '@/components/brand/icons'
import { STORE } from '@/data/store-info'

const ITEMS: { icon: ReactNode; text: string }[] = [
  { icon: <StarIcon size={15} className="text-honey" />, text: `${STORE.rating.value} no Google · ${STORE.rating.count} avaliações` },
  { icon: <Clock3 className="size-[15px] text-honey" />, text: 'Aberto 24 horas' },
  { icon: <MapPin className="size-[15px] text-honey" />, text: 'Entrega em Goiânia e Águas Lindas' },
  { icon: <PenLine className="size-[15px] text-honey" />, text: 'Cartão com a sua mensagem' },
  { icon: <Gift className="size-[15px] text-honey" />, text: 'Balões, flores, pelúcias e vinho' },
  { icon: <InstagramIcon size={15} className="text-honey" />, text: `${STORE.instagram.followers} seguidores no Instagram` },
  { icon: <Heart className="size-[15px] text-honey" />, text: 'Montadas com carinho, uma a uma' },
]

/** Slow ribbon of the shop's credentials right under the hero. */
export function TrustStrip() {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {ITEMS.map((item) => (
        <li key={item.text} className="flex items-center gap-2.5 whitespace-nowrap px-6 text-[13px] font-semibold tracking-[0.01em] text-cream/90">
          {item.icon}
          {item.text}
          <span className="ml-6 size-1 rounded-full bg-honey/50" aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="relative overflow-hidden border-y border-honey/15 bg-espresso py-3.5">
      <div className="group flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-espresso to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-espresso to-transparent" />
    </div>
  )
}
