"use client";

import { createService, moveService, updateService } from "@/app/admin/actions/services";
import { categoryLabels, type ServiceCategory } from "@/content/site";
import { formatNaira } from "@/lib/utils";
import { Checkbox, EditorForm, EditorRow, RowTools } from "./editor";
import { inputClass } from "./styles";
import { Field } from "./ui";

export type ServiceEditRow = {
  id: string;
  slug: string;
  category: ServiceCategory;
  name: string;
  tagline: string;
  description: string;
  priceFromKobo: number;
  showPrice: boolean;
  durationMins: number;
  visible: boolean;
};

function ServiceFields({ service }: { service?: ServiceEditRow }) {
  return (
    <>
      {service && <input type="hidden" name="id" value={service.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name">
          <input name="name" required maxLength={60} defaultValue={service?.name} className={inputClass} />
        </Field>
        <Field label="Group">
          <select name="category" defaultValue={service?.category ?? "lashes"} className={inputClass}>
            {(Object.keys(categoryLabels) as ServiceCategory[]).map((c) => (
              <option key={c} value={c}>
                {categoryLabels[c]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Tagline" hint="One short line under the name.">
        <input name="tagline" required maxLength={80} defaultValue={service?.tagline} className={inputClass} />
      </Field>
      <Field label="Description">
        <textarea
          name="description"
          required
          maxLength={400}
          rows={4}
          defaultValue={service?.description}
          className={`${inputClass} h-auto py-3`}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Starting price (₦)" hint="Shows as “from ₦…” on the card.">
          <input
            name="priceFrom"
            inputMode="numeric"
            required
            defaultValue={service ? String(service.priceFromKobo / 100) : ""}
            className={inputClass}
          />
        </Field>
        <Field label="Duration (minutes)">
          <input
            name="duration"
            type="number"
            min={5}
            max={720}
            step={5}
            required
            defaultValue={service?.durationMins ?? 60}
            className={inputClass}
          />
        </Field>
      </div>
      <div className="flex flex-col gap-3">
        <Checkbox name="showPrice" label="Show price" defaultChecked={service?.showPrice ?? true} hint="Untick to show “price on enquiry”." />
        <Checkbox name="visible" label="Show on the site" defaultChecked={service?.visible ?? true} />
      </div>
    </>
  );
}

export function ServiceList({ services }: { services: ServiceEditRow[] }) {
  return (
    <ul className="flex flex-col divide-y divide-line border-y border-line">
      {services.map((s, i) => (
        <EditorRow
          key={s.id}
          title={s.name}
          meta={`${categoryLabels[s.category]} · ${s.showPrice ? `from ${formatNaira(s.priceFromKobo)}` : "price on enquiry"}`}
          hidden={!s.visible}
          tools={
            <RowTools
              name={s.name}
              isFirst={i === 0}
              isLast={i === services.length - 1}
              onMove={(d) => moveService(s.id, d)}
            />
          }
        >
          <EditorForm action={updateService} submitLabel="SAVE">
            <ServiceFields service={s} />
          </EditorForm>
        </EditorRow>
      ))}
    </ul>
  );
}

export function AddServiceForm() {
  return (
    <EditorForm action={createService} submitLabel="ADD SERVICE" pendingLabel="ADDING…" resetOnSuccess>
      <ServiceFields />
    </EditorForm>
  );
}
