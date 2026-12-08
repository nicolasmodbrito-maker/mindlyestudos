import { cn } from "@/lib/utils";

/** Monograma RR em arco + assinatura "Studio RR". */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-10", className)} aria-hidden>
      <path
        d="M10 60V30a22 22 0 0 1 44 0v30"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".55"
        strokeWidth="1.2"
      />
      <text
        x="32"
        y="45"
        textAnchor="middle"
        fontSize="24"
        fontStyle="italic"
        fontWeight="400"
        letterSpacing="-1.5"
        style={{ fontFamily: "var(--font-serif)" }}
        fill="currentColor"
      >
        RR
      </text>
      <circle cx="32" cy="14.5" r="1.6" fill="var(--color-gold, #b08a55)" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", tone === "light" ? "text-ivory" : "text-espresso", className)}>
      <Monogram className="size-10" />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[1.45rem] tracking-[0.02em]">
          Studio <em className="font-normal">RR</em>
        </span>
        <span className="mt-1 text-[0.56rem] font-semibold tracking-[0.34em] uppercase opacity-70">Renata Ramos Nails</span>
      </span>
    </span>
  );
}
