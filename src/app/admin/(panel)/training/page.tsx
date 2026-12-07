import type { Metadata } from "next";
import { labelClass } from "@/components/admin/styles";
import { AddCourseForm, CourseList } from "@/components/admin/training-editor";
import { MANAGERS, requireRole } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Training" };

export default async function TrainingPage() {
  await requireRole(MANAGERS, "/admin/training");
  const courses = await getDb().trainingCourse.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      duration: true,
      feeKobo: true,
      nextIntake: true,
      includes: true,
      visible: true,
    },
  });

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-4xl md:text-5xl">Training</h1>
        <p className="text-[15px] text-muted">
          The courses in the Academy section. Tap a course to change it. Changes show on the site
          straight away.
        </p>
      </div>

      <CourseList courses={courses} />

      <section className="flex flex-col gap-5">
        <h2 className={labelClass}>ADD A COURSE</h2>
        <AddCourseForm />
      </section>
    </div>
  );
}
