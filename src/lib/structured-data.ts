import {
  booking,
  business,
  faqs,
  priceCategoryLabels,
  priceList,
  type PriceCategory,
} from "@/content/site";

const id = (frag: string) => `${business.url}/#${frag}`;

/** schema.org Offer for a price list item. Prices are in naira. */
function offer(item: (typeof priceList)[number]) {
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

/** One @graph for the home page: BeautySalon + WebSite + FAQPage, built from site content. */
export function homeJsonLd() {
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
        image: `${business.url}/opengraph-image`,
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
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: business.opens,
            closes: business.closes,
          },
        ],
        founder: { "@type": "Person", name: business.owner, alternateName: business.ownerAlias },
        sameAs: [business.instagram, business.tiktok],
        potentialAction: {
          "@type": "ReserveAction",
          target: `https://wa.me/${business.whatsapp}`,
          name: `Book an appointment (${booking.depositPercent}% deposit)`,
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Price list",
          itemListElement: categories.map((c) => ({
            "@type": "OfferCatalog",
            name: priceCategoryLabels[c],
            itemListElement: visible.filter((p) => p.category === c).map(offer),
          })),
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
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}
