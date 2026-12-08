import { Hero } from "@/components/site/hero";
import { Services } from "@/components/site/services";
import { Atelier } from "@/components/site/atelier";
import { Gallery } from "@/components/site/gallery";
import { About, Experience, Faq, FinalCta, Footer, Marquee, Testimonial, Visit } from "@/components/site/sections";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Marquee />
        <Services />
        <About />
        <Atelier />
        <Gallery />
        <Testimonial />
        <Experience />
        <Visit />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
