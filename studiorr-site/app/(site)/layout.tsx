import { SmoothScroll, ScrollAnimations } from "@/components/site/motion";
import { BookingProvider } from "@/components/site/booking";
import { SiteHeader, FloatingCta } from "@/components/site/header";
import { BUSINESS } from "@/lib/business";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "NailSalon",
  name: BUSINESS.fullName,
  alternateName: [BUSINESS.shortName, BUSINESS.name],
  legalName: BUSINESS.legalName,
  url: BUSINESS.website,
  telephone: BUSINESS.phoneE164,
  image: `${BUSINESS.website}/images/nails-nude.webp`,
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: BUSINESS.address.street,
    addressLocality: BUSINESS.address.city,
    addressRegion: BUSINESS.address.state,
    postalCode: BUSINESS.address.zip,
    addressCountry: "BR",
  },
  sameAs: [BUSINESS.instagramUrl],
  paymentAccepted: "Cartão de crédito, cartão de débito, pagamento por aproximação",
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "19:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "07:00", closes: "16:00" },
  ],
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <BookingProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SiteHeader />
        {children}
        <FloatingCta />
        <ScrollAnimations />
      </BookingProvider>
    </SmoothScroll>
  );
}
