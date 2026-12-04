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
import { business } from "@/content/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BeautySalon",
  name: business.name,
  description: business.description,
  url: "https://soria.com.ng",
  telephone: business.phoneE164,
  image: "https://soria.com.ng/images/stock/hero-a.jpg",
  address: {
    "@type": "PostalAddress",
    streetAddress: business.addressLines[0],
    addressLocality: "Sango Ota",
    addressRegion: "Ogun State",
    addressCountry: "NG",
  },
  sameAs: [business.instagram, business.tiktok],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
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
