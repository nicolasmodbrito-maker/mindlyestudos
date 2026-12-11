import type { Metadata, Viewport } from "next";
import { Anton, Inter, Yellowtail } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";

const anton = Anton({ variable: "--fonte-anton", subsets: ["latin"], weight: "400", display: "swap" });
const inter = Inter({ variable: "--fonte-inter", subsets: ["latin"], display: "swap" });
const script = Yellowtail({ variable: "--fonte-script", subsets: ["latin"], weight: "400", display: "swap" });

const url = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.URL || SITE.urlPadrao);

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: {
    default: `${SITE.marca} · Carrinho de sorvete retrô para eventos em ${SITE.cidade.replace(" e região", "")}`,
    template: `%s · ${SITE.marca}`,
  },
  description: SITE.descricao,
  keywords: ["carrinho de sorvete para eventos", "sorvete para casamento", "sorvete para festa infantil", "sorvete expresso", "carrinho retrô", SITE.cidade],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.marca,
    title: `${SITE.marca} · ${SITE.slogan}`,
    description: SITE.descricao,
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "Quatro casquinhas de sorvete: morango, baunilha, uva e maracujá" }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#fbf5ea",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${anton.variable} ${inter.variable} ${script.variable}`} suppressHydrationWarning>
      <head>
        {/* Marca que o JS está ativo antes da pintura, para as animações de entrada não piscarem. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js');setTimeout(function(){if(!window.__srAnim)document.documentElement.classList.remove('js')},3000)`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
