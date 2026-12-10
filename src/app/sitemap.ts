import type { MetadataRoute } from "next";
import { business } from "@/content/site";
import { getContentUpdatedAt } from "@/server/content";

/**
 * lastModified = her most recent content edit. Prerendered: the read is "use cache",
 * tagged with every content tag, so admin saves refresh it.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    {
      url: business.url,
      lastModified: await getContentUpdatedAt(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
