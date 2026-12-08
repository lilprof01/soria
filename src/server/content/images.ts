import "server-only";
import { cacheTag } from "next/cache";
import { imageDefaults, imageKeys, type ImageDefault, type ImageKey } from "@/content/images";
import { galleryLabels, type GalleryImage } from "@/content/site";
import { deliveryUrl } from "@/lib/media";
import { getDb } from "@/server/db";
import { contentTags, readOrFallback } from "./cache";

export type ImagesContent = {
  /** Every slot resolved: her upload if set, else the bundled default. */
  images: Record<ImageKey, ImageDefault>;
  /**
   * Uploaded photos for `service:<slug>` slots, by slug. Includes services added in the
   * back office, which have no bundled default (they fall back to the hero photo).
   */
  serviceUploads: Record<string, ImageDefault>;
  /** The fixed gallery slots gallery-1..9. */
  gallery: GalleryImage[];
};

type SlotOverride = { src?: string; alt?: string | null; label?: string | null };

const SERVICE_PREFIX = "service:";

/** The photo a slot shows when nothing is uploaded (new services borrow the hero photo). */
export function slotDefault(key: string): ImageDefault {
  return imageDefaults[key as ImageKey] ?? imageDefaults.hero;
}

function resolve(overrides: Map<string, SlotOverride>): ImagesContent {
  const images = Object.fromEntries(
    imageKeys.map((key) => {
      const o = overrides.get(key);
      const def = imageDefaults[key];
      const alt = o?.alt ?? def.alt;
      // `fallback` only when an upload is shown, so default slots render exactly as before.
      return [key, o?.src ? { src: o.src, alt, fallback: def.src } : { src: def.src, alt }];
    }),
  ) as Record<ImageKey, ImageDefault>;

  const serviceUploads: Record<string, ImageDefault> = {};
  for (const [key, o] of overrides) {
    if (!key.startsWith(SERVICE_PREFIX) || !o.src) continue;
    // Service photos are decorative (the name is right next to them), so no alt.
    serviceUploads[key.slice(SERVICE_PREFIX.length)] = { src: o.src, alt: "", fallback: slotDefault(key).src };
  }

  const gallery = galleryLabels.map((fallbackLabel, i) => {
    const key = `gallery-${i + 1}` as ImageKey;
    const img = images[key];
    return {
      id: `g${i + 1}`,
      src: img.src,
      alt: img.alt,
      label: overrides.get(key)?.label ?? fallbackLabel,
      ...(img.fallback ? { fallback: img.fallback } : {}),
    };
  });

  return { images, serviceUploads, gallery };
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
      return resolve(
        new Map(
          rows.map((r) => [r.key, { src: r.asset ? deliveryUrl(r.asset.url) : undefined, alt: r.alt, label: r.label }]),
        ),
      );
    },
    () => resolve(new Map()),
  );
}
