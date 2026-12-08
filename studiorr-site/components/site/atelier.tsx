"use client";

import SneakerProductHero, { type SneakerVariant, type SneakerView } from "@/components/ui/sneaker-product-hero";
import { useBooking } from "./booking";

const views = (main: string, ...more: string[]): SneakerView[] => [
  { src: main, label: "Visual completo" },
  { src: main, label: "Detalhe das unhas", focus: [0.55, 0.5], zoom: 1.7 },
  { src: main, label: "Acabamento", focus: [0.45, 0.62], zoom: 2.1 },
  ...more.map((src) => ({ src, label: "Inspiração parecida" })),
];

const VARIANTS: SneakerVariant[] = [
  {
    name: "Nude",
    swatch: "#e5c2b1",
    tint: "#e7c4b4",
    src: "/images/nails-nude.webp",
    gallery: views("/images/nails-nude.webp", "/images/nails-natural.webp", "/images/nails-pink-french.webp"),
  },
  {
    name: "Dourado",
    swatch: "#c5a05a",
    tint: "#d9bd8a",
    src: "/images/nails-gold.webp",
    gallery: views("/images/nails-gold.webp", "/images/nails-glitter.webp"),
  },
  {
    name: "Mocha",
    swatch: "#7b5647",
    tint: "#b88f7d",
    src: "/images/nails-mocha.webp",
    gallery: views("/images/nails-mocha.webp", "/images/nails-taupe.webp"),
  },
  {
    name: "Estrelas",
    swatch: "#a8241d",
    tint: "#e0a79c",
    src: "/images/nails-stars.webp",
    gallery: views("/images/nails-stars.webp", "/images/nails-polka.webp"),
  },
  {
    name: "Vermelho",
    swatch: "#c3141b",
    tint: "#e39088",
    src: "/images/nails-red.webp",
    gallery: views("/images/nails-red.webp", "/images/nails-polka.webp"),
  },
  {
    name: "Oliva",
    swatch: "#5c603d",
    tint: "#adb08b",
    src: "/images/nails-olive.webp",
    gallery: views("/images/nails-olive.webp", "/images/nails-french-sunflower.webp"),
  },
];

export function Atelier() {
  const { open } = useBooking();
  return (
    <section id="atelie" className="relative bg-cream">
      <SneakerProductHero
        variants={VARIANTS}
        defaultVariant={0}
        eyebrow="Ateliê de unhas"
        title="Escolha o visual que é a sua cara"
        description="Inspirações reais, feitas aqui no studio. Escolha um visual e o serviço — a gente cuida do resto."
        sizes={[
          { label: "Esmaltação em gel" },
          { label: "Alongamento em gel" },
          { label: "Unhas decoradas" },
          { label: "Manutenção de alongamento" },
        ]}
        rating={5}
        reviews={11}
        priceText="Sob consulta"
        stockNote="Agenda aberta · terça a sábado"
        toast="Visual escolhido"
        height="min(100svh, 56rem)"
        onAddToCart={({ variant, size }) => {
          window.setTimeout(() => open({ serviceName: size, note: `Inspiração do ateliê: ${variant.name}` }), 900);
        }}
      />
    </section>
  );
}
