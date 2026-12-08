"use client";

import * as React from "react";
import { MapPin } from "lucide-react";
import { BUSINESS } from "@/lib/business";

/**
 * Mapa do Google carregado só quando a pessoa toca em "Ver mapa".
 * O mapa embutido traz muito JavaScript do Google e deixava a rolagem pesada no celular.
 */
export function MapEmbed() {
  const [load, setLoad] = React.useState(false);

  return (
    <>
      {load ? (
        <iframe
          title="Mapa do Studio RR"
          src={BUSINESS.mapsEmbed}
          className="absolute inset-0 size-full border-0"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setLoad(true)}
          className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-4 bg-[#efe4da] text-espresso"
          aria-label="Ver o mapa aqui"
        >
          {/* Ruas desenhadas: lembra um mapa sem carregar nada de fora. */}
          <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
            <rect width="400" height="300" fill="#efe4da" />
            <g fill="none" stroke="#fffaf4" strokeLinecap="round">
              <path d="M-20 220 C80 190 160 240 260 200 S380 150 430 170" strokeWidth="14" />
              <path d="M120 -20 C140 80 110 180 150 320" strokeWidth="10" />
              <path d="M300 -20 L250 320" strokeWidth="8" />
              <path d="M-20 90 L430 120" strokeWidth="7" />
              <path d="M30 -20 L70 320" strokeWidth="5" />
              <path d="M-20 160 L430 60" strokeWidth="4" />
            </g>
            <g fill="#e6d4c6">
              <rect x="160" y="130" width="70" height="44" rx="8" />
              <rect x="40" y="110" width="60" height="70" rx="8" />
              <rect x="270" y="150" width="90" height="40" rx="8" />
              <rect x="180" y="20" width="90" height="56" rx="8" />
            </g>
            <circle cx="205" cy="150" r="60" fill="#b08a55" opacity="0.12" />
          </svg>
          <span className="relative grid size-14 place-items-center rounded-full bg-espresso text-ivory shadow-[0_18px_40px_-14px_rgba(36,25,21,.8)] transition-transform duration-500 group-hover:-translate-y-1">
            <MapPin className="size-6" />
          </span>
          <span className="relative max-w-[16rem] text-center font-serif text-xl leading-snug">{BUSINESS.address.street}</span>
          <span className="relative rounded-full border border-espresso/20 bg-ivory px-4 py-2 text-sm font-semibold">
            Ver mapa aqui
          </span>
        </button>
      )}
    </>
  );
}
