import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold tracking-wide whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-espresso text-ivory",
        soft: "bg-cream text-cocoa",
        gold: "bg-gold/15 text-[#7d5f33]",
        pending: "bg-amber-100 text-amber-800",
        confirmed: "bg-emerald-100 text-emerald-800",
        completed: "bg-stone-200 text-stone-700",
        cancelled: "bg-rose-100 text-rose-800",
        no_show: "bg-orange-100 text-orange-800",
        outline: "border border-border text-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
