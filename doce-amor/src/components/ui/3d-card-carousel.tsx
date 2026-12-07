import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

/**
 * 3D card carousel: a rolling drum of thick cards. The active card faces you,
 * its neighbours roll over the top and under the bottom, showing their backs,
 * and the deck follows the pointer with a gentle tilt.
 *
 * Unlike a full-page scroll trap, input belongs to the carousel only: drag the
 * active card (up/down or sideways), use a horizontal trackpad swipe, the
 * arrow keys while it has focus, or drive it from outside through
 * `activeIndex`. A tap on the active card flips it over.
 */

export type CardCarousel3DProps<T> = {
  items: T[]
  renderFront: (item: T, index: number) => ReactNode
  renderBack?: (item: T, index: number) => ReactNode
  getKey?: (item: T, index: number) => string
  /** Controlled active card. */
  activeIndex?: number
  onActiveChange?: (index: number) => void
  /** Show the back of the active card. */
  flipped?: boolean
  onFlippedChange?: (flipped: boolean) => void
  /** Card width / height. Bank cards are 1.5925; greeting cards about 1.42. */
  aspect?: number
  maxCardWidth?: number
  /** Colour of the card's edge (its thickness). */
  edgeColor?: string
  /** Corner radius in px. */
  radius?: number
  className?: string
  label?: string
  itemLabel?: (item: T, index: number) => string
}

const mod = (a: number, n: number) => ((a % n) + n) % n
const LAYERS = [-1.47, -0.73, 0, 0.73, 1.47]

export function CardCarousel3D<T>({
  items,
  renderFront,
  renderBack,
  getKey,
  activeIndex,
  onActiveChange,
  flipped = false,
  onFlippedChange,
  aspect = 1.5925,
  maxCardWidth = 380,
  edgeColor = '#808080',
  radius = 16,
  className = '',
  label = 'Carrossel de cartões',
  itemLabel,
}: CardCarousel3DProps<T>) {
  const count = items.length
  const containerRef = useRef<HTMLDivElement | null>(null)
  const cardsRefs = useRef<(HTMLDivElement | null)[]>([])

  const progress = useRef(activeIndex ?? 0)
  const target = useRef(activeIndex ?? 0)
  const lastInput = useRef(0)
  const drag = useRef<null | { id: number; x: number; y: number; start: number; moved: number }>(null)
  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  const flip = useRef(flipped ? 1 : 0)
  const flipTarget = useRef(flipped ? 1 : 0)
  const reported = useRef(activeIndex ?? 0)
  const reduced = useRef(false)

  // Latest callbacks, read by the loop without restarting it.
  const onActive = useRef(onActiveChange)
  const onFlip = useRef(onFlippedChange)
  useEffect(() => {
    onActive.current = onActiveChange
    onFlip.current = onFlippedChange
  }, [onActiveChange, onFlippedChange])

  const [metrics, setMetrics] = useState({ cardW: 300, cardH: 300 / aspect })
  const [current, setCurrent] = useState(activeIndex ?? 0)

  // --- controlled index: roll the shortest way round to it -------------------
  useEffect(() => {
    if (activeIndex == null || !count) return
    const cur = Math.round(target.current)
    const idx = mod(cur, count)
    if (idx === activeIndex) return
    let delta = activeIndex - idx
    if (delta > count / 2) delta -= count
    if (delta < -count / 2) delta += count
    target.current = cur + delta
    reported.current = activeIndex
    lastInput.current = performance.now()
  }, [activeIndex, count])

  useEffect(() => {
    flipTarget.current = flipped ? 1 : 0
  }, [flipped])

  // --- size: the card follows the container, never the window ----------------
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const resize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      let cardW = Math.min(maxCardWidth, w * 0.74, h * 0.44 * aspect)
      cardW = Math.round(Math.max(170, cardW))
      setMetrics({ cardW, cardH: Math.round(cardW / aspect) })
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    return () => ro.disconnect()
  }, [aspect, maxCardWidth])

  // --- trackpad swipes (horizontal only, so the page keeps scrolling) --------
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 0.5) return
      e.preventDefault()
      let delta = e.deltaX
      if (e.deltaMode === 1) delta *= 32
      target.current += delta * 0.0045
      lastInput.current = performance.now()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const metricsRef = useRef(metrics)
  useEffect(() => {
    metricsRef.current = metrics
  }, [metrics])

  // --- the loop ---------------------------------------------------------------
  useEffect(() => {
    const el = containerRef.current
    if (!el || !count) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.current = mq.matches
    const onMq = () => (reduced.current = mq.matches)
    mq.addEventListener('change', onMq)

    let frameId = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e ? e.isIntersecting : true
      if (visible && !frameId) frameId = requestAnimationFrame(tick)
    })
    io.observe(el)

    const render = () => {
      const now = performance.now()
      const still = reduced.current
      if (!drag.current && now - lastInput.current > 180) {
        const nearest = Math.round(target.current)
        target.current += (nearest - target.current) * (still ? 1 : 0.08)
      }
      progress.current += (target.current - progress.current) * (still ? 1 : 0.1)
      flip.current += (flipTarget.current - flip.current) * (still ? 1 : 0.12)
      const m = mouse.current
      m.x += ((still ? 0 : m.tx) - m.x) * 0.08
      m.y += ((still ? 0 : m.ty) - m.y) * 0.08

      const idx = mod(Math.round(target.current), count)
      if (idx !== reported.current) {
        reported.current = idx
        setCurrent(idx)
        onActive.current?.(idx)
      }

      const h = el.clientHeight
      const { cardH } = metricsRef.current
      const half = count / 2
      for (let i = 0; i < count; i++) {
        const card = cardsRefs.current[i]
        if (!card) continue
        let offset = i - progress.current
        while (offset > half) offset -= count
        while (offset < -half) offset += count
        const abs = Math.abs(offset)
        const sign = Math.sign(offset)
        if (abs > 3) {
          card.style.visibility = 'hidden'
          continue
        }
        card.style.visibility = 'visible'

        const gap = 30
        const peek = -55
        const D = 1350
        let y = 0
        let z = 0
        let rot = 0
        if (abs <= 1) {
          const e = abs * abs * (3 - 2 * abs)
          y = sign * (e * (cardH + gap))
          z = 400 + e * (220 - 400)
          rot = e * 132
        } else if (abs <= 2) {
          const t = abs - 1
          const e = t * t * (3 - 2 * t)
          const yStart = cardH + gap
          const sEnd = D / (D + 60)
          const yEnd = (h / 2 - peek) / sEnd - cardH / 2
          y = sign * (yStart + e * (yEnd - yStart))
          z = 220 + e * (-60 - 220)
          rot = 132 + e * (175 - 132)
        } else {
          const t = Math.min(abs - 2, 1)
          const e = t * t * (3 - 2 * t)
          const s2 = D / (D + 60)
          const y2 = (h / 2 - peek) / s2 - cardH / 2
          const s3 = D / (D + 250)
          const y3 = (h / 2 + 100) / s3 + cardH / 2
          y = sign * (y2 + e * (y3 - y2))
          z = -60 + e * (-250 + 60)
          rot = 175 + e * (195 - 175)
        }

        const centre = Math.max(0, 1 - abs)
        const tiltX = -m.y * 12 * centre
        const tiltY = m.x * 15 * centre
        // A flip turns the active card over on the drum's own axis, so its back
        // reads the right way up.
        const flipRot = -180 * flip.current * centre
        const rotX = sign * rot + tiltX + flipRot
        card.style.zIndex = String(Math.round(z))
        card.style.transform = `translateY(${y.toFixed(2)}px) translateZ(${z.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(-3deg)`
      }
    }

    const tick = () => {
      if (!visible) {
        frameId = 0
        return
      }
      render()
      frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frameId)
      io.disconnect()
      mq.removeEventListener('change', onMq)
    }
  }, [count])

  // --- input --------------------------------------------------------------------
  const step = (d: number) => {
    target.current = Math.round(target.current) + d
    lastInput.current = performance.now()
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, start: target.current, moved: 0 }
    lastInput.current = performance.now()
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    d.moved = Math.max(d.moved, Math.hypot(dx, dy))
    // Up or left brings the next card in; the dominant axis wins.
    const pull = Math.abs(dy) >= Math.abs(dx) ? -dy * 0.0062 : -dx * 0.0062
    target.current = d.start + pull
    lastInput.current = performance.now()
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    lastInput.current = performance.now() - 200
    if (d.moved < 6) onFlip.current?.(!flipTarget.current)
  }

  const onHover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mouse.current.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
    mouse.current.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
  }
  const onLeave = () => {
    mouse.current.tx = 0
    mouse.current.ty = 0
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault()
      step(1)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault()
      step(-1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onFlip.current?.(!flipTarget.current)
    }
  }

  const { cardW, cardH } = metrics

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full touch-pan-y select-none overflow-hidden outline-none ${className}`}
      role="group"
      aria-roledescription="carrossel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerMove={onHover}
      onPointerLeave={onLeave}
    >
      <div className="pointer-events-none relative flex h-full w-full items-center justify-center" style={{ perspective: '1350px' }}>
        <div className="absolute" style={{ width: cardW, height: cardH, transformStyle: 'preserve-3d' }}>
          {items.map((item, i) => (
            <div
              key={getKey ? getKey(item, i) : i}
              ref={(el) => {
                cardsRefs.current[i] = el
              }}
              className="absolute inset-0"
              style={{ width: cardW, height: cardH, transformStyle: 'preserve-3d' }}
              aria-hidden={i !== current}
            >
              {LAYERS.map((z, layer) => {
                const front = layer === LAYERS.length - 1
                const back = layer === 0
                if (!front && !back) {
                  return (
                    <div
                      key={layer}
                      className="absolute inset-0"
                      style={{ borderRadius: radius, background: edgeColor, transform: `translateZ(${z}px)` }}
                    />
                  )
                }
                return (
                  <div
                    key={layer}
                    className="absolute inset-0 overflow-hidden"
                    style={{
                      borderRadius: radius,
                      transform: back ? `translateZ(${z}px) rotateX(180deg)` : `translateZ(${z}px)`,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      containerType: 'inline-size',
                    }}
                  >
                    {front ? renderFront(item, i) : renderBack ? renderBack(item, i) : renderFront(item, i)}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      {/* The active card is the handle: drag it, or tap it to flip. */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none active:cursor-grabbing"
        style={{ width: cardW, height: cardH }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-hidden="true"
      />
      <p className="sr-only" aria-live="polite">
        {itemLabel ? itemLabel(items[current], current) : `${current + 1} de ${count}`}
        {flipped ? ' — verso' : ''}
      </p>
    </div>
  )
}

export default CardCarousel3D
