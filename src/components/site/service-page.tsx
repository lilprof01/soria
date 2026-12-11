import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { BookButton } from "@/components/booking/book-button";
import { BookingProvider } from "@/components/booking/booking-provider";
import { Reveal } from "@/components/motion";
import { Faq } from "@/components/site/faq";
import { FloatingWhatsApp } from "@/components/site/floating-whatsapp";
import { PriceRowContent, priceRowClass } from "@/components/site/price-row";
import { Reviews } from "@/components/site/reviews";
import { ScrollToTop } from "@/components/site/scroll-to-top";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { CourseCard } from "@/components/site/training";
import { Visit } from "@/components/site/visit";
import {
  servicePageView,
  visibleServicePages,
  type ServicePageSlug,
  type ServicePageView,
} from "@/content/service-pages";
import { servicePageJsonLd } from "@/lib/structured-data";
import { whatsappLink } from "@/lib/utils";
import {
  alt as shareAlt,
  contentType as shareType,
  size as shareSize,
} from "@/app/opengraph-image";
import { getSiteContent } from "@/server/content";

/**
 * One service landing page (/lash-extensions, /brows, …). Each lives in its own static
 * folder (src/app/<slug>/page.tsx) and renders this. Prerendered: every read is "use cache",
 * so admin saves refresh it; a hidden service turns its page into a 404.
 */

export async function servicePageMetadata(slug: ServicePageSlug): Promise<Metadata> {
  const content = await getSiteContent();
  const view = servicePageView(slug, content);
  if (!view) return {};
  const { business } = content;
  // A page-level openGraph replaces the root one, so the share image is named again here.
  const image = { url: "/opengraph-image", ...shareSize, type: shareType, alt: shareAlt };
  return {
    title: view.def.title,
    description: view.description,
    alternates: { canonical: view.path },
    openGraph: {
      title: `${view.def.title} | ${business.name}`,
      description: view.description,
      url: view.path,
      siteName: business.name,
      locale: "en_NG",
      type: "website",
      images: [image],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export async function ServiceLandingPage({ slug }: { slug: ServicePageSlug }) {
  const content = await getSiteContent();
  const view = servicePageView(slug, content);
  if (!view) notFound();

  const { business, booking, payment, priceList } = content;
  const pages = visibleServicePages(content);
  const jsonLd = JSON.stringify(servicePageJsonLd(view, content)).replace(/</g, "\\u003c");

  return (
    <BookingProvider content={{ booking, payment, priceList, whatsapp: business.whatsapp }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <SiteHeader
        name={business.name}
        instagram={business.instagram}
        tiktok={business.tiktok}
        home={false}
        pages={pages}
      />
      <main>
        <PageIntro view={view} whatsapp={business.whatsapp} />
        {view.courses.length > 0 ? (
          <Courses view={view} whatsapp={business.whatsapp} />
        ) : (
          <PagePrices view={view} />
        )}
        <Reviews
          reviews={view.reviews}
          tiktokLikes={business.tiktokLikes}
          tiktokHandle={business.tiktokHandle}
        />
        <Faq faqs={view.faqs} />
        <Visit business={business} />
      </main>
      <SiteFooter business={business} pages={pages} home={false} />
      <FloatingWhatsApp whatsapp={business.whatsapp} />
      <ScrollToTop />
    </BookingProvider>
  );
}

const ctaClass =
  "inline-flex h-14 w-fit items-center justify-center gap-3 bg-accent px-10 text-[12px] font-semibold tracking-[0.22em] text-on-accent transition-colors duration-300 hover:bg-ink hover:text-bg";

/** Compact heading: eyebrow, H1, intro, BOOK (training: ENQUIRE on WhatsApp). */
function PageIntro({ view, whatsapp }: { view: ServicePageView; whatsapp: string }) {
  const { def } = view;
  return (
    <section id="top" className="pt-[140px] pb-16 lg:pt-[190px] lg:pb-24">
      <div className="container-luxe flex flex-col gap-6">
        <span className="eyebrow">{def.eyebrow}</span>
        <h1 className="max-w-[980px] font-display text-[clamp(3rem,8vw,7rem)] leading-[0.95]">
          {def.h1}
        </h1>
        <p className="max-w-[640px] text-[17px] leading-relaxed text-muted lg:text-[19px]">
          {def.intro}
        </p>
        {def.services.length > 0 ? (
          <BookButton
            category={def.pickerCategory}
            className={`${ctaClass} mt-2`}
            aria-label={`Book ${def.label.toLowerCase()}`}
          >
            BOOK <ArrowUpRight className="size-4" />
          </BookButton>
        ) : (
          <a
            href={whatsappLink(whatsapp, "Hi Soria, I'd like to ask about beauty training.")}
            target="_blank"
            rel="noopener"
            className={`${ctaClass} mt-2`}
          >
            ENQUIRE <ArrowUpRight className="size-4" />
          </a>
        )}
      </div>
    </section>
  );
}

/** The page's price rows with the same +/✓ booking toggles as the home price list. */
function PagePrices({ view }: { view: ServicePageView }) {
  if (view.sections.length === 0) return null;
  return (
    <section id="prices" className="bg-surface py-20 lg:py-28">
      <div className="container-luxe">
        <div className="mx-auto flex max-w-[900px] flex-col gap-14">
          {view.sections.map((s) => (
            <Reveal key={s.heading}>
              <h2 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-none">
                {s.heading}
              </h2>
              <ul className="mt-4">
                {s.items.map((p) => (
                  <li key={p.id} className={priceRowClass}>
                    <PriceRowContent item={p} />
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Courses({ view, whatsapp }: { view: ServicePageView; whatsapp: string }) {
  return (
    <section id="courses" className="grain relative bg-night py-20 text-cream lg:py-28">
      <div className="container-luxe">
        <div className="grid grid-cols-1 gap-px bg-white/10 md:grid-cols-3">
          {view.courses.map((c, i) => (
            <Reveal
              key={c.id}
              delay={i * 0.1}
              className="group flex flex-col gap-8 bg-night p-8 lg:p-10"
            >
              <CourseCard course={c} index={i} whatsapp={whatsapp} labelled />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
