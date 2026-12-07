import { AboutPortal } from './about-portal'
import { CardStudio } from './card-studio'
import { CartSheet } from './cart-sheet'
import { Catalog } from './catalog'
import { Delivery } from './delivery'
import { Faq } from './faq'
import { FinalCta } from './final-cta'
import { FloatingContact } from './floating-contact'
import { Hero } from './hero'
import { HowItWorks } from './how-it-works'
import { OrderSentDialog } from './order-sent'
import { ProductSheet } from './product-sheet'
import { Reviews } from './reviews'
import { SearchDialog } from './search-dialog'
import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'
import { TrustStrip } from './trust-strip'

/** The whole one-page site, in reading order. */
export function Site() {
  return (
    <>
      <a href="#catalogo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-espresso focus:px-4 focus:py-2 focus:text-cream">
        Pular para o catálogo
      </a>
      <SiteHeader />
      <main>
        <Hero />
        <TrustStrip />
        <Catalog />
        <CardStudio />
        <AboutPortal />
        <HowItWorks />
        <Reviews />
        <Delivery />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />

      <FloatingContact />
      <ProductSheet />
      <CartSheet />
      <SearchDialog />
      <OrderSentDialog />
    </>
  )
}
