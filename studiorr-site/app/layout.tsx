import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { BUSINESS } from "@/lib/business";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || BUSINESS.website;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Studio RR · Renata Ramos Nails — Unhas, Sobrancelhas e Estética em Goiânia",
    template: "%s · Studio RR",
  },
  description:
    "Alongamento em gel, esmaltação, nail art, design de sobrancelhas, brow lamination, limpeza de pele, spa dos pés e bem-estar no Setor Pedro Ludovico, Goiânia. Mais de 30 anos de experiência. Agende online ou pelo WhatsApp.",
  keywords: [
    "manicure Goiânia",
    "alongamento em gel Goiânia",
    "unhas Setor Pedro Ludovico",
    "brow lamination Goiânia",
    "design de sobrancelhas",
    "spa dos pés",
    "Studio RR",
    "Renata Ramos Nails",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: BUSINESS.fullName,
    title: "Studio RR · Renata Ramos Nails",
    description: "Unhas, sobrancelhas, estética e bem-estar com mais de 30 anos de experiência. Agende seu horário.",
    images: [{ url: "/images/nails-nude.webp", width: 780, height: 1040, alt: "Unhas nude com acabamento impecável" }],
  },
  alternates: { canonical: "/" },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: "#f8f3ee",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        {/* Marca que o JS está ativo antes da pintura, para as animações de entrada não piscarem. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js');setTimeout(function(){if(!window.__rrAnim)document.documentElement.classList.remove('js')},2500)`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
