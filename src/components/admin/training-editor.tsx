"use client";

import { createCourse, deleteCourse, moveCourse, updateCourse } from "@/app/admin/actions/training";
import { formatNaira } from "@/lib/utils";
import { Checkbox, EditorForm, EditorRow, RowTools } from "./editor";
import { inputClass } from "./styles";
import { Field } from "./ui";

export type CourseRow = {
  id: string;
  name: string;
  duration: string;
  feeKobo: number;
  nextIntake: string;
  includes: string[];
  visible: boolean;
};

function CourseFields({ course }: { course?: CourseRow }) {
  return (
    <>
      {course && <input type="hidden" name="id" value={course.id} />}
      <Field label="Course name">
        <input name="name" required maxLength={80} defaultValue={course?.name} className={inputClass} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Duration" hint="e.g. 3 days">
          <input name="duration" required maxLength={40} defaultValue={course?.duration} className={inputClass} />
        </Field>
        <Field label="Fee (₦)">
          <input
            name="fee"
            inputMode="numeric"
            required
            defaultValue={course ? String(course.feeKobo / 100) : ""}
            className={inputClass}
          />
        </Field>
        <Field label="Next intake" hint="e.g. January 2027">
          <input name="nextIntake" required maxLength={60} defaultValue={course?.nextIntake} className={inputClass} />
        </Field>
      </div>
      <Field label="What's included" hint="One item per line.">
        <textarea
          name="includes"
          required
          rows={5}
          defaultValue={course?.includes.join("\n")}
          className={`${inputClass} h-auto py-3`}
        />
      </Field>
      <Checkbox name="visible" label="Show on the site" defaultChecked={course?.visible ?? true} />
    </>
  );
}

export function CourseList({ courses }: { courses: CourseRow[] }) {
  return (
    <ul className="flex flex-col divide-y divide-line border-y border-line">
      {courses.map((c, i) => (
        <EditorRow
          key={c.id}
          title={c.name}
          meta={`${c.duration} · ${formatNaira(c.feeKobo)}`}
          hidden={!c.visible}
          tools={
            <RowTools
              name={c.name}
              isFirst={i === 0}
              isLast={i === courses.length - 1}
              onMove={(d) => moveCourse(c.id, d)}
              onDelete={() => deleteCourse(c.id)}
            />
          }
        >
          <EditorForm action={updateCourse} submitLabel="SAVE">
            <CourseFields course={c} />
          </EditorForm>
        </EditorRow>
      ))}
    </ul>
  );
}

export function AddCourseForm() {
  return (
    <EditorForm action={createCourse} submitLabel="ADD COURSE" pendingLabel="ADDING…" resetOnSuccess>
      <CourseFields />
    </EditorForm>
  );
}
