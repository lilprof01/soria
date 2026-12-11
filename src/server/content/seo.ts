import "server-only";
import { cacheTag } from "next/cache";
import { servicePages, type ServicePageSlug } from "@/content/service-pages";
import { reviews as siteReviews } from "@/content/site";
import { getDb } from "@/server/db";
import { contentTags, readOrFallback } from "./cache";

/** A customer quote for llms.txt. Text reviews only: screenshots say nothing to a crawler. */
export type ReviewQuote = { author: string; service: string; body: string; rating: number };

export const REVIEW_QUOTE_LIMIT = 5;

/**
 * When public content last changed, for the sitemap's lastModified. Tagged with every
 * content tag, so any admin save that changes the site also moves this date.
 * Deletes are not seen (the row is gone); the next edit catches up.
 */
export async function getContentUpdatedAt(): Promise<string> {
  "use cache";
  cacheTag(...Object.values(contentTags));

  return readOrFallback(
    "content updatedAt",
    async () => {
      const db = getDb();
      const latest = { _max: { updatedAt: true } } as const;
      const results = await Promise.all([
        db.businessSettings.aggregate(latest),
        db.openingHours.aggregate(latest),
        db.service.aggregate(latest),
        db.priceItem.aggregate(latest),
        db.trainingCourse.aggregate(latest),
        // Pending reviews are not on the site; approving or hiding one updates the row.
        db.review.aggregate({ ...latest, where: { status: { not: "PENDING" } } }),
        db.imageSlot.aggregate(latest),
      ]);
      const times = results.flatMap((r) => (r._max.updatedAt ? [r._max.updatedAt.getTime()] : []));
      return times.length > 0 ? new Date(Math.max(...times)).toISOString() : null;
    },
    () => new Date().toISOString(),
  );
}

/** The newest approved text reviews, newest first. */
export async function getReviewQuotes(): Promise<ReviewQuote[]> {
  "use cache";
  cacheTag(contentTags.reviews);

  return readOrFallback(
    "review quotes",
    async () => {
      const rows = await getDb().review.findMany({
        where: { status: "APPROVED", body: { not: "" } },
        orderBy: { createdAt: "desc" },
        take: REVIEW_QUOTE_LIMIT,
        select: { author: true, service: true, body: true, rating: true },
      });
      return rows.map((r) => ({ ...r, service: r.service ?? "" }));
    },
    () =>
      siteReviews
        .filter((r) => r.visible && r.body)
        .slice(0, REVIEW_QUOTE_LIMIT)
        .map(({ author, service, body, rating }) => ({ author, service, body, rating })),
  );
}

/**
 * Newest edit behind each service landing page, for its sitemap lastModified: studio
 * settings + hours (meta, Visit block), the page's services, its price rows, its reviews
 * (all reviews when none name its services) and, for /training, the courses.
 * Rows are read hidden ones included, since hiding a row changes the page too.
 */
export async function getServicePagesUpdatedAt(): Promise<Record<ServicePageSlug, string>> {
  "use cache";
  cacheTag(...Object.values(contentTags));

  return readOrFallback(
    "service pages updatedAt",
    async () => {
      const db = getDb();
      const latest = { _max: { updatedAt: true } } as const;
      const [settings, hours, training, services, prices, reviews] = await Promise.all([
        db.businessSettings.aggregate(latest),
        db.openingHours.aggregate(latest),
        db.trainingCourse.aggregate(latest),
        db.service.findMany({ select: { slug: true, name: true, updatedAt: true } }),
        db.priceItem.findMany({ select: { category: true, name: true, updatedAt: true } }),
        db.review.findMany({
          where: { status: { not: "PENDING" } },
          select: { service: true, updatedAt: true },
        }),
      ]);
      const time = (d: Date | null | undefined) => d?.getTime() ?? 0;
      const base = Math.max(time(settings._max.updatedAt), time(hours._max.updatedAt));
      if (base === 0) return null;

      const result = {} as Record<ServicePageSlug, string>;
      for (const def of servicePages) {
        const members = services.filter((s) => def.services.includes(s.slug));
        const names = members.map((s) => s.name.trim().toLowerCase());
        const matched = reviews.filter((r) => names.includes((r.service ?? "").trim().toLowerCase()));
        const times = [
          base,
          ...members.map((s) => time(s.updatedAt)),
          ...prices.filter((p) => def.priceSections.some((s) => s.match(p))).map((p) => time(p.updatedAt)),
          ...(matched.length > 0 ? matched : reviews).map((r) => time(r.updatedAt)),
          def.services.length === 0 ? time(training._max.updatedAt) : 0,
        ];
        result[def.slug] = new Date(Math.max(...times)).toISOString();
      }
      return result;
    },
    () => {
      const now = new Date().toISOString();
      return Object.fromEntries(servicePages.map((p) => [p.slug, now])) as Record<ServicePageSlug, string>;
    },
  );
}
