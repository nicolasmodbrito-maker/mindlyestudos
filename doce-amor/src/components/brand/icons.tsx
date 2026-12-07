import { useId, type SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

const base = ({ size = 20, ...rest }: IconProps) => ({
  width: size,
  height: size,
  'aria-hidden': true as const,
  focusable: false as const,
  ...rest,
})

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(props)}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.09.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.9-11.9a11.82 11.82 0 0 0-3.49-8.4" />
    </svg>
  )
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...base(props)}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.3" />
      <circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function FacebookIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(props)}>
      <path d="M12 1.8C6.37 1.8 1.8 6.37 1.8 12c0 5.08 3.72 9.3 8.6 10.07V14.9H7.82V12h2.58V9.8c0-2.55 1.52-3.96 3.84-3.96 1.11 0 2.28.2 2.28.2v2.5h-1.28c-1.27 0-1.66.79-1.66 1.6V12h2.82l-.45 2.9h-2.37v7.17c4.88-.77 8.62-4.99 8.62-10.07 0-5.63-4.57-10.2-10.2-10.2Z" />
    </svg>
  )
}

export function GoogleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...base(props)}>
      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.87h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.89-1.74 2.99-4.3 2.99-7.34Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.61-2.43l-3.23-2.5c-.9.6-2.04.95-3.38.95-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A9.99 9.99 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.41 13.9A6 6 0 0 1 6.1 12c0-.66.11-1.3.31-1.9V7.51H3.07A9.99 9.99 0 0 0 2 12c0 1.61.39 3.14 1.07 4.49l3.34-2.59Z" />
      <path fill="#EA4335" d="M12 5.98c1.47 0 2.79.5 3.82 1.5l2.87-2.87C16.95 2.99 14.7 2 12 2a9.99 9.99 0 0 0-8.93 5.51l3.34 2.59C7.2 7.74 9.4 5.98 12 5.98Z" />
    </svg>
  )
}

export function StarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(props)}>
      <path d="M12 2.6l2.83 5.9 6.47.77-4.77 4.46 1.23 6.4L12 17.02l-5.76 3.11 1.23-6.4L2.7 9.27l6.47-.77L12 2.6Z" />
    </svg>
  )
}

export function Stars({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <span className={className} style={{ display: 'inline-flex', gap: 1 }} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon key={i} size={size} />
      ))}
    </span>
  )
}

/** Line-art rose, as on the shop's stamp. */
export function RoseSprig(props: IconProps) {
  return (
    <svg viewBox="0 0 64 40" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" {...base(props)}>
      <path d="M30 14c0-3 2.5-5 5-5s4.5 2 4.5 4.5S37.5 18 35 18s-3.5-1.5-3.5-3.5 1.4-2.8 2.8-2.8" />
      <path d="M28.5 13.5c-1 3.5 1.5 7.5 6.5 7.5s7.5-3.5 6.5-7.5" />
      <path d="M31 9.5c-2-.5-4 .5-4.5 2.5M39 9.6c2-.4 3.6.7 4 2.4" />
      <path d="M35 21c0 5-2 9-6 13" />
      <path d="M32.5 27c-3-2-7-1.5-9 1 3 1.5 6.5 1.5 9-1Z" />
      <path d="M33.8 24c2.5-2.5 6.5-2.8 9-.8-2.8 2-6.3 2.5-9 .8Z" />
    </svg>
  )
}

/** A satin bow, for small decorative accents. */
export function Bow(props: IconProps) {
  const id = useId()
  return (
    <svg viewBox="0 0 64 36" fill="none" {...base(props)}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3d28d" />
          <stop offset=".5" stopColor="#c98f3e" />
          <stop offset="1" stopColor="#8a5a20" />
        </linearGradient>
      </defs>
      <path d="M32 16C26 6 12 2 6 6s-2 16 6 17c7 1 14-3 20-7Z" fill={`url(#${id})`} />
      <path d="M32 16c6-10 20-14 26-10s2 16-6 17c-7 1-14-3-20-7Z" fill={`url(#${id})`} />
      <path d="M30 17l-8 17 6-2 3 3 1-18M34 17l8 17-6-2-3 3-1-18" fill={`url(#${id})`} opacity=".92" />
      <rect x="28" y="12" width="8" height="9" rx="3" fill="#b77a2f" />
    </svg>
  )
}
