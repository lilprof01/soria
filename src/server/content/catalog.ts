import "server-only";
import { cacheTag } from "next/cache";
import {
  priceList as sitePriceList,
  reviews as siteReviews,
  services as siteServices,
  trainingCourses as siteTrainingCourses,
  type PriceItem,
  type Review,
  type Service,
  type TrainingCourse,
} from "@/content/site";
import { deliveryUrl } from "@/lib/media";
import { getDb } from "@/server/db";
import { contentTags, readOrFallback } from "./cache";

/**
 * Public lists. Only visible / approved rows leave the server, so hidden prices and
 * pending customer reviews never reach the browser.
 */

/** Service rows without the image: that comes from ImageSlot `service:<slug>` (see index.ts). */
export type ServiceRow = Omit<Service, "image">;

export async function getServiceRows(): Promise<ServiceRow[]> {
  "use cache";
  cacheTag(contentTags.services);

  return readOrFallback(
    "services",
    () =>
      getDb().service.findMany({
        where: { visible: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          slug: true,
          category: true,
          name: true,
          tagline: true,
          description: true,
          priceFromKobo: true,
          showPrice: true,
          durationMins: true,
          visible: true,
          sortOrder: true,
        },
      }),
    // `image` rides along; getSiteContent() replaces it from the image slots.
    () => siteServices.filter((s) => s.visible),
  );
}

export async function getPriceList(): Promise<PriceItem[]> {
  "use cache";
  cacheTag(contentTags.prices);

  return readOrFallback(
    "prices",
    async () => {
      const rows = await getDb().priceItem.findMany({
        where: { visible: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
      return rows.map((r) => ({
        id: r.id,
        category: r.category,
        name: r.name,
        note: r.note ?? undefined,
        pricing: r.pricing,
        priceKobo: r.priceKobo,
        priceMaxKobo: r.priceMaxKobo ?? undefined,
        showPrice: r.showPrice,
        visible: r.visible,
        bookable: r.bookable,
        sortOrder: r.sortOrder,
      }));
    },
    () => sitePriceList.filter((p) => p.visible),
  );
}

export async function getTrainingCourses(): Promise<TrainingCourse[]> {
  "use cache";
  cacheTag(contentTags.training);

  return readOrFallback(
    "training",
    () =>
      getDb().trainingCourse.findMany({
        where: { visible: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          duration: true,
          feeKobo: true,
          nextIntake: true,
          includes: true,
          visible: true,
          sortOrder: true,
        },
      }),
    () => siteTrainingCourses.filter((t) => t.visible),
  );
}

export async function getReviews(): Promise<Review[]> {
  "use cache";
  cacheTag(contentTags.reviews);

  return readOrFallback(
    "reviews",
    async () => {
      const rows = await getDb().review.findMany({
        where: { status: "APPROVED" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          author: true,
          service: true,
          body: true,
          rating: true,
          image: { select: { url: true, width: true, height: true } },
        },
      });
      return rows.map(({ image, ...r }) => ({
        ...r,
        service: r.service ?? "",
        visible: true,
        ...(image && { image: { src: deliveryUrl(image.url), width: image.width, height: image.height } }),
      }));
    },
    () => siteReviews.filter((r) => r.visible),
  );
}
