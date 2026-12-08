"use client";

import { CalendarHeart, Star } from "lucide-react";
import { Component as RadiantHero, type Slide } from "@/components/ui/radiant-hero";
import { BookButton, useBooking } from "./booking";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "./icons";
import { BUSINESS, DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from "@/lib/business";
import { Magnetic } from "./motion";

const REVIEWS = `${BUSINESS.google.rating.toFixed(1).replace(".", ",")} · ${BUSINESS.google.reviews} avaliações no Google`;

export function Hero() {
  const { open } = useBooking();
  const wa = (service: string) => () =>
    window.open(whatsappLink(`Olá, Renata! Vi no site e queria saber mais sobre ${service}. 💅`), "_blank", "noopener");

  const slides: Slide[] = [
    {
      eyebrow: "Studio RR · Goiânia",
      title: (
        <>
          Unhas que <em className="text-gradient-gold font-normal">contam</em> a sua história
        </>
      ),
      description:
        "Alongamento em gel, esmaltação e nail art feitos à mão, com a precisão de quem cuida de unhas há mais de 30 anos.",
      media: { type: "image", src: "/images/nails-nude.webp", alt: "Mão com unhas nude quadradas e anéis dourados" },
      product: {
        name: "Alongamento em gel",
        category: "Unhas & Alongamentos",
        image: { type: "image", src: "/images/nails-pink-french.webp", alt: "Francesinha rosada feita no studio" },
        hoverImage: "/images/nails-natural.webp",
        badges: ["Mais procurado"],
        price: "Valor sob consulta",
        rating: 5,
        reviews: REVIEWS,
        onBook: () => open({ serviceName: "Alongamento em gel" }),
        onWhatsApp: wa("alongamento em gel"),
      },
    },
    {
      eyebrow: "Nail art exclusiva",
      title: (
        <>
          Detalhes que <em className="text-gradient-gold font-normal">brilham</em> de perto
        </>
      ),
      description: "Francesinhas, glitter, desenhos e unitárias: cada unha pode ser uma pequena obra de arte.",
      media: { type: "image", src: "/images/nails-gold.webp", alt: "Unhas amendoadas com glitter dourado, verde e azul" },
      product: {
        name: "Unhas decoradas",
        category: "Nail art",
        image: { type: "image", src: "/images/nails-polka.webp", alt: "Unhas com poá vermelho e branco" },
        hoverImage: "/images/nails-glitter.webp",
        badges: ["Feito à mão"],
        price: "Valor sob consulta",
        rating: 5,
        reviews: REVIEWS,
        onBook: () => open({ serviceName: "Unhas decoradas" }),
        onWhatsApp: wa("unhas decoradas"),
      },
    },
    {
      eyebrow: "Cuidado completo",
      title: (
        <>
          Sobrancelhas, pele e <em className="text-gradient-gold font-normal">bem-estar</em>
        </>
      ),
      description:
        "Design de sobrancelhas, brow lamination, limpeza de pele e o spa dos pés com velaterapia — tudo num só lugar.",
      media: { type: "image", src: "/images/nails-mocha.webp", alt: "Unhas em tom mocha segurando um celular" },
      product: {
        name: "Design de sobrancelhas",
        category: "Sobrancelhas",
        image: { type: "image", src: "/images/brow-henna.webp", alt: "Design de sobrancelha com henna" },
        hoverImage: "/images/skin-facial.webp",
        badges: ["Design personalizado"],
        price: "Valor sob consulta",
        rating: 5,
        reviews: REVIEWS,
        onBook: () => open({ serviceName: "Design de sobrancelhas" }),
        onWhatsApp: wa("design de sobrancelhas"),
      },
    },
    {
      eyebrow: "Do clássico ao ousado",
      title: (
        <>
          O seu estilo, <em className="text-gradient-gold font-normal">em cada</em> detalhe
        </>
      ),
      description: "Nudes elegantes, vermelhos marcantes ou estrelas: a gente traduz a sua personalidade nas unhas.",
      media: { type: "image", src: "/images/nails-stars.webp", alt: "Unhas nude com estrelas vermelhas pintadas à mão" },
      product: {
        name: "Esmaltação em gel",
        category: "Unhas",
        image: { type: "image", src: "/images/nails-red.webp", alt: "Unhas vermelhas amendoadas" },
        hoverImage: "/images/nails-olive.webp",
        badges: ["Brilho duradouro"],
        price: "Valor sob consulta",
        rating: 5,
        reviews: REVIEWS,
        onBook: () => open({ serviceName: "Esmaltação em gel" }),
        onWhatsApp: wa("esmaltação em gel"),
      },
    },
  ];

  return (
    <div id="inicio">
      <RadiantHero
        slides={slides}
        actions={
          <>
            <Magnetic>
              <BookButton variant="gold" size="lg">
                <CalendarHeart /> Agendar meu horário
              </BookButton>
            </Magnetic>
            <Button asChild size="lg" variant="outline" className="border-ivory/35 text-ivory hover:bg-ivory/10">
              <a href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener">
                <WhatsAppIcon /> WhatsApp
              </a>
            </Button>
          </>
        }
        footer={
          <a
            href={BUSINESS.mapsUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-3 text-sm text-ivory/75 transition-colors hover:text-ivory"
          >
            <span className="flex text-gold-light">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-current" />
              ))}
            </span>
            {REVIEWS}
          </a>
        }
      />
    </div>
  );
}
