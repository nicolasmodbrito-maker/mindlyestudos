import { Check, Minus, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

/** A pill button for single-choice groups (role radio) or multi-choice toggles. */
export function Chip({
  selected,
  onClick,
  children,
  hint,
  mode = 'radio',
  className,
  tone = 'ink',
}: {
  selected: boolean
  onClick: () => void
  children: ReactNode
  hint?: string
  mode?: 'radio' | 'toggle'
  className?: string
  tone?: 'ink' | 'cream'
}) {
  const a11y = mode === 'radio' ? { role: 'radio' as const, 'aria-checked': selected } : { 'aria-pressed': selected }
  return (
    <button
      type="button"
      onClick={onClick}
      {...a11y}
      className={cn(
        'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-left text-[13.5px] font-semibold transition-[background-color,border-color,color] duration-200',
        tone === 'ink'
          ? selected
            ? 'border-espresso bg-espresso text-cream'
            : 'border-border bg-card text-cocoa hover:border-caramel/70 hover:text-espresso'
          : selected
            ? 'border-honey bg-honey text-espresso'
            : 'border-cream/20 bg-cream/5 text-cream/85 hover:border-honey/60 hover:text-cream',
        className,
      )}
    >
      {selected && mode === 'toggle' && <Check className="size-3.5" strokeWidth={2.6} />}
      <span>{children}</span>
      {hint && <span className={cn('text-[11.5px] font-medium', selected ? 'opacity-75' : 'text-muted-foreground', tone === 'cream' && !selected && 'text-cream/55')}>{hint}</span>}
    </button>
  )
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 20,
  label = 'Quantidade',
  size = 'md',
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  label?: string
  size?: 'sm' | 'md'
}) {
  const btn = cn(
    'grid place-items-center rounded-full text-espresso transition hover:bg-accent disabled:opacity-35 disabled:hover:bg-transparent',
    size === 'sm' ? 'size-8' : 'size-10',
  )
  return (
    <div className="inline-flex items-center rounded-full border border-border bg-card" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Diminuir">
        <Minus className="size-4" />
      </button>
      <span className={cn('text-center font-bold tabular-nums text-espresso', size === 'sm' ? 'w-5 text-sm' : 'w-7')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Aumentar">
        <Plus className="size-4" />
      </button>
    </div>
  )
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  optional,
  children,
  className,
}: {
  label: ReactNode
  htmlFor?: string
  error?: string | false
  hint?: ReactNode
  optional?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {optional && <span className="font-medium text-muted-foreground">(opcional)</span>}
      </Label>
      {children}
      {error ? (
        <p id={htmlFor ? `${htmlFor}-erro` : undefined} className="text-[12.5px] font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[12.5px] leading-snug text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

/** Small numbered heading for the steps inside sheets. */
export function StepTitle({ n, children, aside }: { n?: number; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h3 className="flex items-baseline gap-2.5 text-[0.98rem] font-bold text-espresso">
        {n != null && <span className="font-display-soft text-[1.1rem] font-semibold italic text-caramel">{n}.</span>}
        {children}
      </h3>
      {aside}
    </div>
  )
}
