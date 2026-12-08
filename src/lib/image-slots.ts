/**
 * What the back office says about each fixed image slot (keys: src/content/images.ts).
 * `aspect` and `position` match how the site crops the photo (object-cover), on phones,
 * so her preview shows what gets cut off. Service slots are built per Service row.
 */

export type SlotMeta = {
  title: string;
  where: string;
  /** CSS aspect-ratio of the preview. */
  aspect: string;
  /** CSS object-position, when the site uses one. */
  position?: string;
  /** Alt text is read out / shown (false = decorative, alt=""). */
  altEditable: boolean;
};

export const mainSlots = {
  hero: {
    title: "Main photo",
    where: "Top of the home page, next to the headline.",
    aspect: "3 / 4",
    position: "50% 30%",
    altEditable: true,
  },
  "story-1": { title: "Story, large photo", where: "“Meet Soria” section.", aspect: "4 / 5", altEditable: true },
  "story-2": { title: "Story, small photo", where: "“Meet Soria” section, overlapping the large one.", aspect: "1 / 1", altEditable: true },
  training: {
    title: "Training background",
    where: "Faint background behind the training courses.",
    aspect: "16 / 9",
    altEditable: false,
  },
} satisfies Record<string, SlotMeta>;

export const serviceSlotMeta: Omit<SlotMeta, "title"> = {
  where: "Small photo beside the service in the services list (shown on phones).",
  aspect: "1 / 1",
  altEditable: false,
};

export const GALLERY_SLOTS = 9;

export const gallerySlotMeta = (n: number): SlotMeta => ({
  title: `Gallery ${n}`,
  where: "The gallery strip. Tap opens it full size.",
  aspect: "15 / 22",
  altEditable: true,
});

export const ALT_MAX = 150;
export const LABEL_MAX = 24;
