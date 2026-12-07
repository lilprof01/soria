"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { logActivity } from "@/server/activity";
import {
  checkbox,
  fields,
  firstIssue,
  idSchema,
  lines,
  nairaSchema,
  reorder,
  SAVE_FAILED,
  text,
  type EditorState,
} from "@/server/admin/content";
import { MANAGERS, requireRole } from "@/server/auth/session";
import { contentTags } from "@/server/content";
import { getDb } from "@/server/db";

const PATH = "/admin/training";

const courseSchema = z
  .object({
    name: text("Course name", 80),
    duration: text("Duration", 40),
    fee: nairaSchema("Fee"),
    nextIntake: text("Next intake", 60),
    includes: lines("What's included", 12, 120),
    visible: z.boolean(),
  })
  .transform(({ fee, ...rest }) => ({ ...rest, feeKobo: fee }));

function parse(formData: FormData) {
  return courseSchema.safeParse({
    ...fields(formData, ["name", "duration", "fee", "nextIntake", "includes"] as const),
    visible: checkbox(formData, "visible"),
  });
}

function saved() {
  updateTag(contentTags.training);
  refresh();
}

export async function createCourse(_prev: EditorState, formData: FormData): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  const parsed = parse(formData);
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  try {
    const db = getDb();
    const last = await db.trainingCourse.aggregate({ _max: { sortOrder: true } });
    const course = await db.trainingCourse.create({
      data: { ...parsed.data, sortOrder: (last._max.sortOrder ?? 0) + 1 },
    });
    await logActivity({
      userId: me.id,
      action: "training.create",
      entity: "TrainingCourse",
      entityId: course.id,
      details: { name: course.name },
    });
  } catch (error) {
    console.error("[training] create failed", error);
    return { error: SAVE_FAILED };
  }
  saved();
  return { success: parsed.data.visible ? "Added. It's on the site now." : "Added, hidden from the site." };
}

export async function updateCourse(_prev: EditorState, formData: FormData): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  const id = idSchema.safeParse(formData.get("id"));
  const parsed = parse(formData);
  if (!id.success) return { error: "That course no longer exists." };
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  try {
    const db = getDb();
    const before = await db.trainingCourse.findUnique({ where: { id: id.data }, select: { id: true } });
    if (!before) return { error: "That course no longer exists." };
    await db.trainingCourse.update({ where: { id: id.data }, data: parsed.data });
    await logActivity({
      userId: me.id,
      action: "training.update",
      entity: "TrainingCourse",
      entityId: id.data,
      details: { name: parsed.data.name, feeKobo: parsed.data.feeKobo, visible: parsed.data.visible },
    });
  } catch (error) {
    console.error("[training] update failed", error);
    return { error: SAVE_FAILED };
  }
  saved();
  return { success: "Saved." };
}

export async function deleteCourse(courseId: string): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  const id = idSchema.safeParse(courseId);
  if (!id.success) return { error: "That course no longer exists." };

  try {
    const course = await getDb().trainingCourse.delete({ where: { id: id.data } });
    await logActivity({
      userId: me.id,
      action: "training.delete",
      entity: "TrainingCourse",
      entityId: id.data,
      details: { name: course.name, feeKobo: course.feeKobo },
    });
  } catch (error) {
    console.error("[training] delete failed", error);
    return { error: SAVE_FAILED };
  }
  saved();
  return {};
}

export async function moveCourse(courseId: string, direction: "up" | "down"): Promise<EditorState> {
  const me = await requireRole(MANAGERS, PATH);
  const id = idSchema.safeParse(courseId);
  if (!id.success || (direction !== "up" && direction !== "down")) return { error: "That move isn't valid." };

  try {
    const db = getDb();
    const rows = await db.trainingCourse.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: { id: true, sortOrder: true },
    });
    const changes = reorder(rows, id.data, direction);
    if (changes.length === 0) return {};
    await db.$transaction(
      changes.map((c) => db.trainingCourse.update({ where: { id: c.id }, data: { sortOrder: c.sortOrder } })),
    );
    await logActivity({
      userId: me.id,
      action: "training.move",
      entity: "TrainingCourse",
      entityId: id.data,
      details: { direction },
    });
  } catch (error) {
    console.error("[training] move failed", error);
    return { error: SAVE_FAILED };
  }
  saved();
  return {};
}
