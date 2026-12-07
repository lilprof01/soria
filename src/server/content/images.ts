import "server-only";
import { cacheTag } from "next/cache";
import { imageDefaults, imageKeys, type ImageDefault, type ImageKey } from "@/content/images";
import { galleryLabels, type GalleryImage } from "@/content/site";
import { getDb } from "@/server/db";
import { contentTags, readOrFallback } from "./cache";

export type ImagesContent = {
  /** Every slot resolved: her upload if set, else the bundled default. */
  images: Record<ImageKey, ImageDefault>;
  /** The fixed gallery slots gallery-1..9. */
  gallery: GalleryImage[];
};

type SlotOverride = { src?: string; alt?: string | null; label?: string | null };

function resolve(overrides: Map<string, SlotOverride>): ImagesContent {
  const images = Object.fromEntries(
    imageKeys.map((key) => {
      const o = overrides.get(key);
      return [key, { src: o?.src ?? imageDefaults[key].src, alt: o?.alt ?? imageDefaults[key].alt }];
    }),
  ) as Record<ImageKey, ImageDefault>;

  const gallery = galleryLabels.map((fallbackLabel, i) => {
    const key = `gallery-${i + 1}` as ImageKey;
    return {
      id: `g${i + 1}`,
      src: images[key].src,
      alt: images[key].alt,
      label: overrides.get(key)?.label ?? fallbackLabel,
    };
  });

  return { images, gallery };
}

/** ImageSlot overrides. No row, or no asset, keeps the default photo from src/content/images.ts. */
export async function getImages(): Promise<ImagesContent> {
  "use cache";
  cacheTag(contentTags.images);

  return readOrFallback(
    "images",
    async () => {
      const rows = await getDb().imageSlot.findMany({
        select: { key: true, alt: true, label: true, asset: { select: { url: true } } },
      });
      return resolve(new Map(rows.map((r) => [r.key, { src: r.asset?.url, alt: r.alt, label: r.label }])));
    },
    () => resolve(new Map()),
  );
}
