"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { logActivity } from "@/server/activity";
import {
  checkbox,
  fields,
  firstIssue,
  idSchema,
  nairaSchema,
  reorder,
  SAVE_FAILED,
  text,
  type EditorState,
} from "@/server/admin/content";
import { MANAGERS, requireRole } from "@/server/auth/session";
import { contentTags } from "@/server/content";
import { getDb } from "@/server/db";

const PATH = "/admin/services";

const serviceSchema = z
  .object({
    category: z.enum(["lashes", "brows", "nails", "hair", "pedicure"], "Pick a category."),
    name: text("Name", 60),
    tagline: text("Tagline", 80),
    description: text("Description", 400),
    priceFrom: nairaSchema("Starting price"),
    duration: z.coerce
      .number("Duration: enter minutes, e.g. 90.")
      .int("Duration: whole minutes only.")
      .min(5, "Duration: at least 5 minutes.")
      .max(720, "Duration: at most 720 minutes."),
    showPrice: z.boolean(),
    visible: z.boolean(),
  })
  .transform(({ priceFrom, duration, ...rest }, ctx) => {
    if (rest.showPrice && priceFrom === 0) {
      ctx.addIssue({ code: "custom", message: "Enter a starting price, or untick “Show price”." });
      return z.NEVER;
    }
    return { ...rest, priceFromKobo: priceFrom, durationMins: duration };
  });

const FIELDS = ["category", "name", "tagline", "description", "priceFrom", "duration"] as const;

function parse(formData: FormData) {
  return serviceSchema.safeParse({
    ...fields(formData, FIELDS),
    showPrice: checkbox(formData, "showPrice"),
    visible: checkbox(formData, "visible"),
  });
}

function saved() {
  updateTag(contentTags.services);
  refresh();
}

/** "Brow lamination & tint" → "brow-lamination-tint". Fixed once created: the photo slot uses it. */
function slugify(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "service"
  );
}

export async function createService(_prev: EditorState, formData: FormData): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  const parsed = parse(formData);
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  try {
    const db = getDb();
    const base = slugify(parsed.data.name);
    const taken = new Set(
      (await db.service.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map(
        (s) => s.slug,
      ),
    );
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

    const last = await db.service.aggregate({ _max: { sortOrder: true } });
    const service = await db.service.create({
      data: { ...parsed.data, slug, sortOrder: (last._max.sortOrder ?? 0) + 1 },
    });
    await logActivity({
      userId: me.id,
      action: "service.create",
      entity: "Service",
      entityId: service.id,
      details: { name: service.name, slug },
    });
  } catch (error) {
    console.error("[services] create failed", error);
    return { error: SAVE_FAILED };
  }
  saved();
  return { success: parsed.data.visible ? "Added. It's on the site now." : "Added, hidden from the site." };
}

export async function updateService(_prev: EditorState, formData: FormData): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  const id = idSchema.safeParse(formData.get("id"));
  const parsed = parse(formData);
  if (!id.success) return { error: "That service no longer exists." };
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  try {
    const db = getDb();
    const before = await db.service.findUnique({ where: { id: id.data }, select: { id: true } });
    if (!before) return { error: "That service no longer exists." };
    await db.service.update({ where: { id: id.data }, data: parsed.data });
    await logActivity({
      userId: me.id,
      action: "service.update",
      entity: "Service",
      entityId: id.data,
      details: { name: parsed.data.name, visible: parsed.data.visible, priceFromKobo: parsed.data.priceFromKobo },
    });
  } catch (error) {
    console.error("[services] update failed", error);
    return { error: SAVE_FAILED };
  }
  saved();
  return { success: "Saved." };
}

export async function moveService(serviceId: string, direction: "up" | "down"): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  const id = idSchema.safeParse(serviceId);
  if (!id.success || (direction !== "up" && direction !== "down")) return { error: "That move isn't valid." };

  try {
    const db = getDb();
    const rows = await db.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: { id: true, sortOrder: true },
    });
    const changes = reorder(rows, id.data, direction);
    if (changes.length === 0) return {};
    await db.$transaction(
      changes.map((c) => db.service.update({ where: { id: c.id }, data: { sortOrder: c.sortOrder } })),
    );
    await logActivity({ userId: me.id, action: "service.move", entity: "Service", entityId: id.data, details: { direction } });
  } catch (error) {
    console.error("[services] move failed", error);
    return { error: SAVE_FAILED };
  }
  saved();
  return {};
}
