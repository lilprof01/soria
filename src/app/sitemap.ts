import type { MetadataRoute } from "next";
import { visibleServicePages } from "@/content/service-pages";
import { business } from "@/content/site";
import { getContentUpdatedAt, getServicePagesUpdatedAt, getSiteContent } from "@/server/content";

/**
 * Home lastModified = her most recent content edit; each service landing page gets the
 * newest edit behind it. Hidden pages are left out. Prerendered: every read is
 * "use cache" (tagged with the content tags), so admin saves refresh it.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [content, homeUpdated, pagesUpdated] = await Promise.all([
    getSiteContent(),
    getContentUpdatedAt(),
    getServicePagesUpdatedAt(),
  ]);
  const origin = business.url;
  return [
    { url: origin, lastModified: homeUpdated, changeFrequency: "weekly", priority: 1 },
    ...visibleServicePages(content).map((p) => ({
      url: `${origin}${p.href}`,
      lastModified: pagesUpdated[p.slug],
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
