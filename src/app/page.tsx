import { BookingProvider } from "@/components/booking/booking-provider";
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
import { appointmentPhrase, faqList } from "@/content/copy";
import { visibleServicePages } from "@/content/service-pages";
import { hoursPhrase } from "@/lib/hours";
import { homeJsonLd } from "@/lib/structured-data";
import { getSiteContent } from "@/server/content";

/** Prerendered: every read in getSiteContent is "use cache" (DB, or site.ts on failure). */
export default async function Home() {
  const content = await getSiteContent();
  const { business, booking, payment, priceList, images } = content;
  const pages = visibleServicePages(content);
  const jsonLd = JSON.stringify(homeJsonLd(content)).replace(/</g, "\\u003c");

  return (
    <BookingProvider content={{ booking, payment, priceList, whatsapp: business.whatsapp }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <SiteHeader name={business.name} instagram={business.instagram} tiktok={business.tiktok} pages={pages} />
      <main>
        <Hero
          appointment={appointmentPhrase(content.openingHours)}
          tagline={business.tagline} tiktokLikes={business.tiktokLikes} image={images.hero} />
        <Marquee services={content.services} />
        <Services services={content.services} pages={pages} />
        <Story business={business} images={[images["story-1"], images["story-2"]]} />
        <Experience />
        <Gallery
          gallery={content.gallery}
          instagram={business.instagram}
          instagramHandle={business.instagramHandle}
        />
        <Prices
          priceList={priceList}
          depositPercent={booking.depositPercent}
          whatsapp={business.whatsapp}
          pages={pages}
        />
        <Training
          trainingCourses={content.trainingCourses}
          image={images.training}
          whatsapp={business.whatsapp}
          openDaily={hoursPhrase(content.openingHours).daily}
          pageHref={pages.find((p) => p.slug === "training")?.href}
        />
        <Reviews
          reviews={content.reviews}
          tiktokLikes={business.tiktokLikes}
          tiktokHandle={business.tiktokHandle}
        />
        <Faq faqs={faqList(content)} />
        <Visit business={business} />
      </main>
      <SiteFooter business={business} pages={pages} />
      <FloatingWhatsApp whatsapp={business.whatsapp} />
      <ScrollToTop />
    </BookingProvider>
  );
}
