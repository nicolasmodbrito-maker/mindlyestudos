import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full text-sm font-semibold tracking-wide transition-[background-color,color,box-shadow,transform] duration-300 ease-[var(--ease-out-expo)] outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_10px_30px_-12px_rgba(36,25,21,.55)] hover:bg-cocoa",
        gold: "bg-gold text-white shadow-[0_12px_30px_-12px_rgba(176,138,85,.8)] hover:bg-[#9c7846]",
        whatsapp: "bg-whatsapp text-white shadow-[0_12px_30px_-12px_rgba(31,168,85,.7)] hover:bg-[#178a45]",
        outline: "border border-current/25 bg-transparent hover:bg-foreground/5",
        light: "bg-porcelain text-espresso shadow-sm hover:bg-white",
        ghost: "hover:bg-foreground/6",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        link: "rounded-none px-0 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-xs",
        lg: "h-13 px-8 text-[0.95rem]",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
