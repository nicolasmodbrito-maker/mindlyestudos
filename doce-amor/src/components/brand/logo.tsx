import { cn } from '@/lib/utils'
import { RoseSprig } from './icons'

/** Script wordmark with the small caps line, for bars and footers. */
export function Wordmark({ className, tone = 'ink', sub = true }: { className?: string; tone?: 'ink' | 'cream' | 'current'; sub?: boolean }) {
  const color = tone === 'ink' ? 'text-espresso' : tone === 'cream' ? 'text-cream' : ''
  return (
    <span className={cn('inline-flex flex-col items-start leading-none', color, className)}>
      <span className="font-script whitespace-nowrap text-[1.7em] leading-[0.9] tracking-normal">Doce Amor</span>
      {sub && <span className="mt-[0.18em] pl-[0.15em] text-[0.42em] font-semibold uppercase tracking-[0.28em] opacity-75">Cestas &amp; presentes</span>}
    </span>
  )
}

/** The shop's oval stamp: script name, a rose, double rule. */
export function StampLogo({ className, title = 'Doce Amor' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 240 150" className={cn('text-espresso', className)} role="img" aria-label={title}>
      <ellipse cx="120" cy="75" rx="114" ry="68" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <ellipse cx="120" cy="75" rx="106" ry="61" fill="none" stroke="currentColor" strokeWidth="0.9" opacity=".7" />
      <text x="120" y="80" textAnchor="middle" fontFamily="'Great Vibes', cursive" fontSize="50" fill="currentColor">
        Doce Amor
      </text>
      <text x="120" y="108" textAnchor="middle" fontFamily="'Plus Jakarta Sans Variable', sans-serif" fontSize="9.5" letterSpacing="3.2" fontWeight="600" fill="currentColor" opacity=".8">
        CESTAS DE CAFÉ E PRESENTES
      </text>
      <g transform="translate(150 98) scale(0.9)">
        <RoseSprig width={64} height={40} />
      </g>
    </svg>
  )
}
