import {
  business as siteBusiness,
  priceCategoryLabels,
  type PriceCategory,
  type PriceItem,
  type TrainingCourse,
  type SiteContent,
} from "@/content/site";
import { faqList } from "@/content/copy";
import type { ServicePageView } from "@/content/service-pages";
import { hoursSpec } from "@/lib/hours";

const id = (frag: string) => `${siteBusiness.url}/#${frag}`;

/** schema.org Offer for a price list item. Prices are in naira. */
function offer(item: PriceItem) {
  const base = {
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name: item.name,
      ...(item.note && { description: item.note }),
    },
  };
  if (!item.showPrice) return base;
  const naira = item.priceKobo / 100;
  if (item.pricing === "fixed") return { ...base, price: naira, priceCurrency: "NGN" };
  return {
    ...base,
    priceSpecification: {
      "@type": "PriceSpecification",
      priceCurrency: "NGN",
      minPrice: naira,
      ...(item.priceMaxKobo && { maxPrice: item.priceMaxKobo / 100 }),
    },
  };
}

/** schema.org Offer for a training course, provided by the studio. */
function courseOffer(course: TrainingCourse) {
  const facts = [
    course.includes.length > 0 && `Includes ${course.includes.join(", ")}.`,
    course.duration && `Duration: ${course.duration}.`,
    course.nextIntake && `Next intake: ${course.nextIntake}.`,
  ].filter(Boolean);
  return {
    "@type": "Offer",
    price: course.feeKobo / 100,
    priceCurrency: "NGN",
    itemOffered: {
      "@type": "Course",
      name: course.name,
      ...(facts.length > 0 && { description: facts.join(" ") }),
      provider: { "@id": id("business") },
    },
  };
}

/**
 * Her uploaded photos (hero, then gallery). Bundled stock defaults are never listed:
 * the Pexels licence must not imply they show her work. An upload carries `fallback`.
 */
function uploadedPhotos({ images, gallery }: Pick<SiteContent, "images" | "gallery">): string[] {
  const urls = [images.hero, ...gallery].filter((img) => img.fallback).map((img) => img.src);
  return [...new Set(urls)];
}

/** One @graph for the home page: BeautySalon + WebSite + FAQPage, built from site content. */
export function homeJsonLd(
  content: Pick<
    SiteContent,
    "business" | "booking" | "openingHours" | "priceList" | "payment" | "trainingCourses" | "images" | "gallery"
  >,
) {
  const { business, booking, openingHours, priceList } = content;
  const courses = content.trainingCourses.filter((t) => t.visible).sort((a, b) => a.sortOrder - b.sortOrder);
  const shareImage = `${business.url}/opengraph-image`;
  const photos = uploadedPhotos(content);
  const visible = priceList.filter((p) => p.visible).sort((a, b) => a.sortOrder - b.sortOrder);
  const categories = (Object.keys(priceCategoryLabels) as PriceCategory[]).filter((c) =>
    visible.some((p) => p.category === c),
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BeautySalon",
        "@id": id("business"),
        name: business.name,
        alternateName: business.shortName,
        slogan: business.tagline,
        description: business.description,
        url: business.url,
        telephone: business.phoneE164,
        ...(business.email && { email: business.email }),
        image: photos.length > 0 ? [shareImage, ...photos] : shareImage,
        logo: `${business.url}/icon.svg`,
        priceRange: "₦₦",
        currenciesAccepted: "NGN",
        paymentAccepted: "Bank transfer, Cash",
        address: {
          "@type": "PostalAddress",
          streetAddress: business.addressLines[0],
          addressLocality: "Sango Ota",
          addressRegion: "Ogun State",
          addressCountry: "NG",
        },
        geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
        hasMap: business.mapUrl,
        areaServed: business.areaServed.map((name) => ({ "@type": "Place", name })),
        openingHoursSpecification: hoursSpec(openingHours).map((spec) => ({
          "@type": "OpeningHoursSpecification",
          ...spec,
        })),
        founder: { "@type": "Person", name: business.owner, alternateName: business.ownerAlias },
        sameAs: [business.instagram, business.tiktok, ...(business.googleBusinessUrl ? [business.googleBusinessUrl] : [])],
        potentialAction: {
          "@type": "ReserveAction",
          target: `https://wa.me/${business.whatsapp}`,
          name: `Book an appointment (${booking.depositPercent}% deposit)`,
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Price list",
          itemListElement: [
            ...categories.map((c) => ({
              "@type": "OfferCatalog",
              name: priceCategoryLabels[c],
              itemListElement: visible.filter((p) => p.category === c).map(offer),
            })),
            ...(courses.length > 0
              ? [{ "@type": "OfferCatalog", name: "Beauty training", itemListElement: courses.map(courseOffer) }]
              : []),
          ],
        },
      },
      {
        "@type": "WebSite",
        "@id": id("website"),
        url: business.url,
        name: business.name,
        inLanguage: "en-NG",
        publisher: { "@id": id("business") },
      },
      {
        "@type": "FAQPage",
        "@id": id("faq"),
        mainEntity: faqList(content).map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}

/**
 * @graph for a service landing page: Service (with its price rows) or the training
 * courses, a BreadcrumbList and the page's FAQPage. The studio itself is described on
 * the home page; here it is referenced by @id with the basics repeated.
 */
export function servicePageJsonLd(
  view: ServicePageView,
  { business }: Pick<SiteContent, "business">,
) {
  const url = `${business.url}${view.path}`;
  const provider = {
    "@type": "BeautySalon",
    "@id": id("business"),
    name: business.name,
    url: business.url,
    telephone: business.phoneE164,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.addressLines[0],
      addressLocality: "Sango Ota",
      addressRegion: "Ogun State",
      addressCountry: "NG",
    },
  };
  const areaServed = business.areaServed.map((name) => ({ "@type": "Place", name }));

  const main =
    view.courses.length > 0
      ? {
          "@type": "ItemList",
          "@id": `${url}#courses`,
          name: view.def.h1.replace(/\.$/, ""),
          itemListElement: view.courses.map((c, i) => {
            const { itemOffered, ...offerOnly } = courseOffer(c);
            return {
              "@type": "ListItem",
              position: i + 1,
              item: { ...itemOffered, offers: offerOnly },
            };
          }),
        }
      : {
          "@type": "Service",
          "@id": `${url}#service`,
          name: view.def.label,
          serviceType: view.def.label,
          description: view.description,
          url,
          provider: { "@id": id("business") },
          areaServed,
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `${view.def.label} prices`,
            itemListElement: view.sections.map((s) => ({
              "@type": "OfferCatalog",
              name: s.heading,
              itemListElement: s.items.map(offer),
            })),
          },
        };

  return {
    "@context": "https://schema.org",
    "@graph": [
      provider,
      main,
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: business.name, item: business.url },
          { "@type": "ListItem", position: 2, name: view.def.label, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: view.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}
