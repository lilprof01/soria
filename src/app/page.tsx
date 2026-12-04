import { Experience } from "@/components/site/experience";
import { Faq } from "@/components/site/faq";
import { FloatingWhatsApp } from "@/components/site/floating-whatsapp";
import { Gallery } from "@/components/site/gallery";
import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { Prices } from "@/components/site/prices";
import { Reviews } from "@/components/site/reviews";
import { ScrollToTop } from "@/components/site/scroll-to-top";
import { Services } from "@/components/site/services";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Story } from "@/components/site/story";
import { Training } from "@/components/site/training";
import { Visit } from "@/components/site/visit";
import { homeJsonLd } from "@/lib/structured-data";

const jsonLd = JSON.stringify(homeJsonLd()).replace(/</g, "\\u003c");

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <SiteHeader />
      <main>
        <Hero />
        <Marquee />
        <Services />
        <Story />
        <Experience />
        <Gallery />
        <Prices />
        <Training />
        <Reviews />
        <Faq />
        <Visit />
      </main>
      <SiteFooter />
      <FloatingWhatsApp />
      <ScrollToTop />
    </>
  );
}
