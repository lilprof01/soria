import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { business } from "@/content/site";

/** Build time, as before. Cached so the sitemap stays prerendered under Cache Components. */
async function builtAt() {
  "use cache";
  cacheLife("max");
  return new Date();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    {
      url: business.url,
      lastModified: await builtAt(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
