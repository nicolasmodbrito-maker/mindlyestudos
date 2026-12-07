import type { KeyboardEvent } from 'react'
import type { CardDesign } from '@/data/cards'
import { cn } from '@/lib/utils'
import { CardBack, CardFront } from './card-art'

/** A flat card that turns over to show the message as it is typed. */
export function FlipCardPreview({
  design,
  message,
  to,
  from,
  flipped,
  onFlip,
  className,
}: {
  design: CardDesign
  message: string
  to?: string
  from?: string
  flipped: boolean
  onFlip: () => void
  className?: string
}) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onFlip()
    }
  }
  const face = 'absolute inset-0 overflow-hidden rounded-[14px] shadow-[0_18px_40px_-22px_rgba(43,27,20,.55),0_2px_6px_rgba(43,27,20,.12)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]'
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onFlip}
      onKeyDown={onKey}
      aria-label={flipped ? 'Mostrar a frente do cartão' : 'Mostrar o verso do cartão, com a mensagem'}
      className={cn('group relative block w-full cursor-pointer rounded-[14px] outline-none [perspective:1100px] focus-visible:ring-[3px] focus-visible:ring-ring/40', className)}
    >
      <div
        className="relative w-full transition-transform duration-700 ease-[cubic-bezier(.3,.9,.25,1)] [transform-style:preserve-3d] motion-reduce:transition-none"
        style={{ aspectRatio: '1.42', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        <div className={face} style={{ containerType: 'inline-size' }}>
          <CardFront design={design} />
        </div>
        <div className={cn(face, '[transform:rotateY(180deg)]')} style={{ containerType: 'inline-size' }}>
          <CardBack message={message} to={to} from={from} />
        </div>
      </div>
    </div>
  )
}
