import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function SectionHeading({
  eyebrow,
  title,
  children,
  align = 'left',
  className,
  tone = 'ink',
}: {
  eyebrow: string
  title: ReactNode
  children?: ReactNode
  align?: 'left' | 'center'
  className?: string
  tone?: 'ink' | 'cream'
}) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      <p className={cn('eyebrow', tone === 'cream' && 'text-honey')}>{eyebrow}</p>
      <h2
        className={cn(
          'font-display-soft mt-3 text-[2rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[2.6rem]',
          tone === 'cream' ? 'text-cream' : 'text-espresso',
        )}
      >
        {title}
      </h2>
      {children && <div className={cn('mt-4 text-[1.02rem] leading-relaxed', tone === 'cream' ? 'text-cream/80' : 'text-muted-foreground')}>{children}</div>}
    </div>
  )
}

/** Fades content up the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={cn('transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none', shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0', className)}
      style={{ transitionDelay: shown ? `${delay}ms` : undefined }}
    >
      {children}
    </div>
  )
}
