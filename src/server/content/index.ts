import "server-only";
import { defaultImage, type ImageKey } from "@/content/images";
import type { SiteContent } from "@/content/site";
import { hhmm, hoursSummary } from "@/lib/hours";
import { getServiceRows, getPriceList, getReviews, getTrainingCourses } from "./catalog";
import { getImages } from "./images";
import { getOpeningHours, getSettings } from "./settings";

export { contentTags } from "./cache";
export { getImages } from "./images";
export { getOpeningHours, getSettings } from "./settings";
export { getPriceList, getReviews, getServiceRows, getTrainingCourses } from "./catalog";
export { getContentUpdatedAt, getReviewQuotes, getServicePagesUpdatedAt, type ReviewQuote } from "./seo";

/** Business info with display hours derived from the weekly OpeningHours rows. */
export async function getBusiness(): Promise<SiteContent["business"]> {
  const [{ business }, openingHours] = await Promise.all([getSettings(), getOpeningHours()]);
  const firstOpen = openingHours.find((d) => !d.closed);
  return {
    ...business,
    hours: hoursSummary(openingHours),
    opens: firstOpen ? hhmm(firstOpen.opensMin) : "",
    closes: firstOpen ? hhmm(firstOpen.closesMin) : "",
  };
}

/** Booking rules plus the weekly hours the start times come from. */
export async function getBookingSettings(): Promise<SiteContent["booking"]> {
  const [{ booking }, week] = await Promise.all([getSettings(), getOpeningHours()]);
  return { ...booking, week };
}

/**
 * Everything the public pages show that the back office edits. Each part is its own
 * cached read (see cache.ts); this only stitches them together, so it is cheap to call
 * from the page, its metadata and the text routes alike.
 */
export async function getSiteContent(): Promise<SiteContent> {
  const [settings, business, openingHours, serviceRows, priceList, trainingCourses, reviews, media] =
    await Promise.all([
      getSettings(),
      getBusiness(),
      getOpeningHours(),
      getServiceRows(),
      getPriceList(),
      getTrainingCourses(),
      getReviews(),
      getImages(),
    ]);

  const services = serviceRows.map((s) => {
    const upload = media.serviceUploads[s.slug];
    if (upload) return { ...s, image: upload.src, imageFallback: upload.fallback };
    // A service added in the back office has no bundled default: it borrows the hero photo.
    const image = media.images[`service:${s.slug}` as ImageKey] ?? defaultImage("hero");
    return { ...s, image: image.src };
  });

  return {
    business,
    openingHours,
    payment: settings.payment,
    booking: { ...settings.booking, week: openingHours },
    services,
    priceList,
    trainingCourses,
    reviews,
    gallery: media.gallery,
    images: media.images,
  };
}
