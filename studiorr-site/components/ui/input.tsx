import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 rounded-xl border border-input bg-white/70 px-4 text-[0.95rem] text-foreground shadow-[inset_0_1px_2px_rgba(36,25,21,.04)] transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 focus-visible:border-gold focus-visible:ring-3 focus-visible:ring-gold/20 disabled:opacity-50 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-24 w-full rounded-xl border border-input bg-white/70 px-4 py-3 text-[0.95rem] text-foreground transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 focus-visible:border-gold focus-visible:ring-3 focus-visible:ring-gold/20",
        className,
      )}
      {...props}
    />
  );
}

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn("text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase", className)}
      {...props}
    />
  );
}

function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="select"
      className={cn(
        "flex h-11 w-full appearance-none rounded-xl border border-input bg-white/70 bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%237b6760' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10 pl-4 text-[0.95rem] outline-none focus-visible:border-gold focus-visible:ring-3 focus-visible:ring-gold/20",
        className,
      )}
      {...props}
    />
  );
}

export { Input, Textarea, Label, Select };
