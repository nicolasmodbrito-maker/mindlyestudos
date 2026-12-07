import type { CSSProperties, ReactNode } from 'react'
import type { CardDesign, CardTheme } from '@/data/cards'
import { RoseSprig } from '@/components/brand/icons'

/**
 * The fronts and backs of the message cards. Sized in container units (cqw):
 * the carousel face is an inline-size container, so a card reads the same at
 * any width.
 */

const CONFETTI: [number, number, number, string, number][] = [
  // x%, y%, size (cqw), colour, rotation
  [8, 14, 2.2, '#c98b7f', 20], [18, 72, 1.6, '#b9813a', -30], [27, 30, 1.2, '#e5bd6c', 45], [36, 86, 2, '#c98b7f', 10],
  [62, 12, 1.4, '#b9813a', -15], [74, 64, 2.4, '#e5bd6c', 35], [86, 22, 1.8, '#c98b7f', -40], [92, 80, 1.3, '#b9813a', 60],
  [48, 8, 1.1, '#e5bd6c', 0], [12, 44, 1.4, '#e5bd6c', -10], [80, 42, 1.1, '#b9813a', 25], [56, 90, 1.5, '#c98b7f', -25],
]

const STARS: [number, number, number][] = [
  [10, 16, 2.2], [24, 70, 1.4], [33, 26, 1.1], [70, 14, 1.8], [84, 58, 2.4], [90, 24, 1.2], [58, 84, 1.3], [14, 86, 1.6], [46, 10, 1.2], [76, 82, 1],
]

function Sparkle({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${s}cqw`, height: `${s}cqw`, color }}
      aria-hidden="true"
    >
      <path d="M10 0l2.2 7.8L20 10l-7.8 2.2L10 20l-2.2-7.8L0 10l7.8-2.2Z" fill="currentColor" />
    </svg>
  )
}

function Heart({ x, y, s, color, r = 0, fill = false }: { x: number; y: number; s: number; color: string; r?: number; fill?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 22"
      style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${s}cqw`, transform: `rotate(${r}deg)`, color }}
      aria-hidden="true"
    >
      <path
        d="M12 21s-8.5-5.2-10.6-10.3C-.2 6.4 2.6 1.5 7 1.5c2.3 0 4 1.3 5 3 1-1.7 2.7-3 5-3 4.4 0 7.2 4.9 5.6 9.2C20.5 15.8 12 21 12 21Z"
        fill={fill ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={fill ? 0 : 1.4}
      />
    </svg>
  )
}

const THEME_STYLE: Record<CardTheme, { bg: string; ink: string; kicker: string; titleClass?: string }> = {
  sunrise: { bg: 'linear-gradient(165deg,#fff1d8 0%,#f9d29b 46%,#f0a682 100%)', ink: '#4a2a1c', kicker: '#8a4f2c' },
  confetti: { bg: 'radial-gradient(120% 90% at 50% 0%,#fffaf2 0%,#f7ead8 100%)', ink: '#5b3a24', kicker: '#a06a2c' },
  love: { bg: 'radial-gradient(120% 120% at 30% 10%,#c33a3f 0%,#9b1f28 55%,#6f121b 100%)', ink: '#fbe7c6', kicker: '#f3cf8f' },
  floral: { bg: 'linear-gradient(160deg,#fbeee9 0%,#f4dcd3 100%)', ink: '#5a2f2a', kicker: '#a8645a' },
  kraft: { bg: '#c9a476', ink: '#3b2416', kicker: '#5e3a20' },
  night: { bg: 'radial-gradient(120% 100% at 70% 0%,#4a2f22 0%,#2b1b14 60%,#1c110c 100%)', ink: '#f3d79f', kicker: '#e5bd6c' },
}

function Decor({ theme }: { theme: CardTheme }) {
  switch (theme) {
    case 'sunrise':
      return (
        <svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <g stroke="#fff6e4" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round">
            {Array.from({ length: 11 }, (_, i) => {
              const a = Math.PI * (0.08 + (i * 0.84) / 10)
              return <line key={i} x1={200 - Math.cos(a) * 92} y1={292 - Math.sin(a) * 92} x2={200 - Math.cos(a) * 150} y2={292 - Math.sin(a) * 150} />
            })}
          </g>
          <circle cx="200" cy="292" r="74" fill="#fff4dc" fillOpacity=".7" />
          <circle cx="200" cy="292" r="56" fill="#ffe2a8" />
          <path d="M0 262c60-18 120-18 200-4s140 10 200-6v28H0Z" fill="#f6b98f" fillOpacity=".55" />
        </svg>
      )
    case 'confetti':
      return (
        <>
          {CONFETTI.map(([x, y, s, c, r], i) =>
            i % 3 === 0 ? (
              <span key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${s * 2.2}cqw`, height: `${s * 0.7}cqw`, background: c, borderRadius: 99, transform: `rotate(${r}deg)` }} />
            ) : (
              <span key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${s}cqw`, height: `${s}cqw`, background: c, borderRadius: '50%', opacity: 0.85 }} />
            ),
          )}
          <svg viewBox="0 0 400 40" className="absolute left-0 top-0 w-full" aria-hidden="true">
            <path d="M0 6 Q50 30 100 10 T200 12 T300 10 T400 8" fill="none" stroke="#b9813a" strokeWidth="1.2" />
            {[30, 80, 130, 180, 230, 280, 330, 380].map((x, i) => (
              <path key={x} d={`M${x - 9} ${14 + (i % 2) * 3}l9 16 9-16Z`} fill={['#c98b7f', '#e5bd6c', '#b9813a'][i % 3]} opacity=".9" />
            ))}
          </svg>
        </>
      )
    case 'love':
      return (
        <>
          <Heart x={6} y={10} s={9} color="#f3cf8f" r={-14} />
          <Heart x={80} y={8} s={7} color="#f3cf8f" r={12} />
          <Heart x={86} y={62} s={10} color="#f3cf8f" r={-8} />
          <Heart x={10} y={66} s={6} color="#f3cf8f" r={16} fill />
          <Heart x={72} y={36} s={3.5} color="#f8dca6" fill />
          <Heart x={22} y={40} s={3} color="#f8dca6" r={-10} fill />
          <div className="absolute inset-[4%] rounded-[3cqw] border" style={{ borderColor: 'rgba(243,207,143,.5)' }} />
        </>
      )
    case 'floral':
      return (
        <>
          <RoseSprig style={{ position: 'absolute', left: '-2%', bottom: '2%', width: '34cqw', height: 'auto', color: '#c98b7f' }} />
          <RoseSprig style={{ position: 'absolute', right: '-3%', top: '2%', width: '30cqw', height: 'auto', color: '#c98b7f', transform: 'rotate(180deg)' }} />
          <div className="absolute inset-[5%] rounded-[2.5cqw] border" style={{ borderColor: 'rgba(168,100,90,.35)' }} />
        </>
      )
    case 'kraft':
      return (
        <>
          <div className="paper-grain absolute inset-0 opacity-90" />
          <svg viewBox="0 0 400 280" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <path d="M-10 70 C120 40 260 110 410 60" fill="none" stroke="#f4ead8" strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" />
            <path d="M-10 74 C120 44 260 114 410 64" fill="none" stroke="#7a5332" strokeWidth="1.4" opacity=".55" />
          </svg>
          <div className="absolute right-[7%] top-[8%] grid size-[15cqw] place-items-center rounded-full border-2 border-dashed" style={{ borderColor: 'rgba(59,36,22,.45)' }}>
            <span className="font-script text-[3.6cqw] leading-none" style={{ color: '#3b2416' }}>
              Doce Amor
            </span>
          </div>
        </>
      )
    case 'night':
      return (
        <>
          {STARS.map(([x, y, s], i) => (
            <Sparkle key={i} x={x} y={y} s={s} color={i % 2 ? '#e5bd6c' : '#f3d79f'} />
          ))}
          <svg viewBox="0 0 40 40" className="absolute right-[9%] top-[12%] w-[11cqw]" aria-hidden="true">
            <path d="M28 4a16 16 0 1 0 8 26A14 14 0 0 1 28 4Z" fill="#f3d79f" />
          </svg>
        </>
      )
  }
}

export function CardFront({ design }: { design: CardDesign }) {
  const t = THEME_STYLE[design.theme]
  const titleStyle: CSSProperties =
    design.theme === 'love' || design.theme === 'night'
      ? {
          background: 'linear-gradient(100deg,#c9933f 0%,#f6dc9c 42%,#e2b05e 60%,#c9933f 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }
      : { color: t.ink }
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: t.bg }}>
      <Decor theme={design.theme} />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-[8%] text-center">
        <span className="mb-[1.6cqw] text-[2.9cqw] font-semibold uppercase tracking-[0.28em]" style={{ color: t.kicker }}>
          {design.kicker}
        </span>
        <span className="font-script text-[13.5cqw] leading-[1.02]" style={titleStyle}>
          {design.title}
        </span>
      </div>
      <span className="absolute bottom-[5.5%] left-1/2 -translate-x-1/2 font-script text-[4.2cqw] leading-none opacity-80" style={{ color: t.kicker }}>
        Doce Amor
      </span>
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,.35),inset_0_0_0_1px_rgba(0,0,0,.05)]" />
    </div>
  )
}

export function CardBack({ message, to, from, placeholder = 'Sua mensagem aparece aqui, do jeitinho que você escrever.' }: { message: string; to?: string; from?: string; placeholder?: string }) {
  const empty = !message.trim()
  return (
    <div
      className="absolute inset-0 flex flex-col px-[7%] pb-[6%] pt-[7%]"
      style={{
        background:
          'repeating-linear-gradient(180deg, transparent 0, transparent calc(8.2cqw - 1px), rgba(185,129,58,.16) calc(8.2cqw - 1px), rgba(185,129,58,.16) 8.2cqw), linear-gradient(180deg,#fffdf8,#fbf3e6)',
        backgroundPosition: '0 4.6cqw, 0 0',
      }}
    >
      <span className="text-[3cqw] font-semibold uppercase tracking-[0.24em] text-caramel-ink/80">{to?.trim() ? `Para ${to.trim()}` : 'Para alguém especial'}</span>
      <p
        className="mt-[2.4cqw] line-clamp-6 font-display text-[4.6cqw] italic leading-[8.2cqw] text-espresso"
        style={{ opacity: empty ? 0.45 : 1, fontVariationSettings: "'SOFT' 100" }}
      >
        {empty ? placeholder : message.trim()}
      </p>
      <span className="mt-auto self-end font-script text-[6cqw] leading-none text-cocoa">{from?.trim() ? `com carinho, ${from.trim()}` : 'com carinho'}</span>
    </div>
  )
}

/** A small, flat version of a card front, for pickers and summaries. */
export function CardThumb({ design, className, children }: { design: CardDesign; className?: string; children?: ReactNode }) {
  return (
    <div className={className} style={{ containerType: 'inline-size', position: 'relative', overflow: 'hidden' }}>
      <CardFront design={design} />
      {children}
    </div>
  )
}
