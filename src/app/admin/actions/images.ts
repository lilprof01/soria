"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { ALT_MAX, GALLERY_SLOTS, LABEL_MAX, mainSlots } from "@/lib/image-slots";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL, UPLOAD_FORMATS } from "@/lib/media";
import { logActivity } from "@/server/activity";
import { fields, firstIssue, SAVE_FAILED, text, type EditorState } from "@/server/admin/content";
import { MANAGERS, requireRole } from "@/server/auth/session";
import { contentTags } from "@/server/content";
import { getDb } from "@/server/db";
import {
  destroyAsset,
  fetchAsset,
  isOwnPublicId,
  signUpload,
  type UploadSignature,
} from "@/server/media/cloudinary";

const PATH = "/admin/images";
const NO_SLOT = "That photo spot no longer exists. Reload the page.";

type SlotKind = "main" | "service" | "gallery";

/** Fixed keys, or `service:<slug>` for a service that exists (hidden ones included). */
async function slotKind(key: unknown): Promise<SlotKind | null> {
  if (typeof key !== "string" || key.length > 80) return null;
  if (Object.hasOwn(mainSlots, key)) return "main";
  const gallery = /^gallery-(\d)$/.exec(key);
  if (gallery) return Number(gallery[1]) >= 1 && Number(gallery[1]) <= GALLERY_SLOTS ? "gallery" : null;
  if (key.startsWith("service:")) {
    const service = await getDb().service.findUnique({ where: { slug: key.slice(8) }, select: { id: true } });
    return service ? "service" : null;
  }
  return null;
}

function altEditable(key: string, kind: SlotKind) {
  return kind === "gallery" || (kind === "main" && mainSlots[key as keyof typeof mainSlots].altEditable);
}

function saved() {
  updateTag(contentTags.images);
  refresh();
}

/** Deletes an upload (DB row + Cloudinary file) once no slot or review uses it. */
async function removeIfUnused(assetId: string) {
  const db = getDb();
  const [slots, reviews] = await Promise.all([
    db.imageSlot.count({ where: { assetId } }),
    db.review.count({ where: { imageAssetId: assetId } }),
  ]);
  if (slots + reviews > 0) return;
  const asset = await db.mediaAsset.delete({ where: { id: assetId }, select: { publicId: true } }).catch(() => null);
  if (asset) await destroyAsset(asset.publicId);
}

export async function signImageUpload(
  key: string,
): Promise<{ error: string; upload?: never } | { upload: UploadSignature; error?: never }> {
  await requireRole(MANAGERS, PATH);
  if (!(await slotKind(key))) return { error: NO_SLOT };
  const upload = signUpload();
  if (!upload) return { error: "Photo uploads aren't set up yet (Cloudinary keys missing)." };
  return { upload };
}

/** Called after the browser has uploaded straight to Cloudinary. Trusts only Cloudinary's own record. */
export async function saveImageUpload(key: string, publicId: string): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  if (!(await slotKind(key))) return { error: NO_SLOT };
  if (typeof publicId !== "string" || !isOwnPublicId(publicId)) return { error: "That upload isn't valid. Try again." };

  let oldAssetId: string | null = null;
  try {
    const asset = await fetchAsset(publicId);
    if (!asset) return { error: "The upload didn't arrive. Try again." };
    const formatOk = (UPLOAD_FORMATS as readonly string[]).includes(asset.format);
    if (!formatOk || asset.bytes > MAX_UPLOAD_BYTES) {
      await destroyAsset(publicId);
      return { error: formatOk ? `That photo is over ${MAX_UPLOAD_LABEL}.` : "Use a JPG, PNG or WebP photo." };
    }

    const db = getDb();
    oldAssetId = await db.$transaction(async (tx) => {
      const media = await tx.mediaAsset.upsert({
        where: { publicId },
        create: {
          publicId,
          url: asset.secureUrl,
          width: asset.width,
          height: asset.height,
          bytes: asset.bytes,
          format: asset.format,
          uploadedById: me.id,
        },
        update: {},
        select: { id: true },
      });
      const before = await tx.imageSlot.findUnique({ where: { key }, select: { assetId: true } });
      await tx.imageSlot.upsert({
        where: { key },
        create: { key, assetId: media.id },
        update: { assetId: media.id },
      });
      return before?.assetId && before.assetId !== media.id ? before.assetId : null;
    });

    await logActivity({
      userId: me.id,
      action: "image.upload",
      entity: "ImageSlot",
      entityId: key,
      details: { key, publicId, bytes: asset.bytes, width: asset.width, height: asset.height },
    });
  } catch (error) {
    console.error("[images] save upload failed", error);
    return { error: SAVE_FAILED };
  }

  saved();
  if (oldAssetId) await removeIfUnused(oldAssetId).catch((e) => console.error("[images] cleanup failed", e));
  return { success: "Photo saved. It's on the site now." };
}

/** Back to the bundled photo. Her alt text goes too (it described her photo); the gallery caption stays. */
export async function resetImage(key: string): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  if (!(await slotKind(key))) return { error: NO_SLOT };

  let oldAssetId: string | null = null;
  try {
    const db = getDb();
    const before = await db.imageSlot.findUnique({ where: { key }, select: { assetId: true } });
    if (!before?.assetId) return { success: "Already showing the default photo." };
    oldAssetId = before.assetId;
    await db.imageSlot.update({ where: { key }, data: { assetId: null, alt: null } });
    await logActivity({ userId: me.id, action: "image.reset", entity: "ImageSlot", entityId: key, details: { key } });
  } catch (error) {
    console.error("[images] reset failed", error);
    return { error: SAVE_FAILED };
  }

  saved();
  await removeIfUnused(oldAssetId).catch((e) => console.error("[images] cleanup failed", e));
  return { success: "Default photo back on the site." };
}

const textSchema = z.object({
  alt: text("Description", ALT_MAX).optional(),
  label: text("Caption", LABEL_MAX).optional(),
});

/** Alt text (hero, story, gallery) and the gallery caption. */
export async function saveImageText(_prev: EditorState, formData: FormData): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  const key = formData.get("key");
  const kind = await slotKind(key);
  if (!kind || typeof key !== "string") return { error: NO_SLOT };

  const raw = fields(formData, ["alt", "label"] as const);
  const parsed = textSchema.safeParse({
    alt: altEditable(key, kind) ? raw.alt : undefined,
    label: kind === "gallery" ? raw.label : undefined,
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const data = parsed.data;
  if (data.alt === undefined && data.label === undefined) return { error: "This photo has no text to edit." };

  try {
    await getDb().imageSlot.upsert({ where: { key }, create: { key, ...data }, update: data });
    await logActivity({ userId: me.id, action: "image.text", entity: "ImageSlot", entityId: key, details: { key, ...data } });
  } catch (error) {
    console.error("[images] save text failed", error);
    return { error: SAVE_FAILED };
  }
  saved();
  return { success: "Saved." };
}
