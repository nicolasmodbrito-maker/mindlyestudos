import * as React from 'react'
import { Slot } from 'radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-[color,background-color,box-shadow,transform] duration-200 outline-none select-none disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-soft hover:bg-primary/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        outline: 'border border-espresso/15 bg-card/70 text-foreground hover:bg-accent hover:border-espresso/25',
        ghost: 'text-foreground hover:bg-accent',
        link: 'h-auto rounded-none px-0 text-caramel-ink underline-offset-4 hover:underline',
        destructive: 'bg-destructive text-white hover:bg-destructive/90',
        whatsapp: 'bg-whatsapp text-white shadow-soft hover:bg-whatsapp-ink',
        gold: 'bg-[linear-gradient(135deg,#f3d382,#c9933f_55%,#a8681f)] text-espresso shadow-soft hover:brightness-105',
        cream: 'bg-cream text-espresso shadow-soft hover:bg-white',
      },
      size: {
        default: 'h-11 px-5',
        sm: 'h-9 px-4 text-[0.8rem]',
        lg: 'h-12 px-6 text-[0.95rem]',
        xl: 'h-14 px-7 text-base',
        icon: 'size-11',
        'icon-sm': 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
