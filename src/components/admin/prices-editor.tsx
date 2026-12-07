"use client";

import {
  createPriceItem,
  deletePriceItem,
  movePriceItem,
  updatePriceItem,
} from "@/app/admin/actions/prices";
import { priceCategoryLabels, type PriceCategory, type Pricing } from "@/content/site";
import { itemPriceLabel } from "@/lib/booking";
import { Checkbox, EditorForm, EditorRow, RowTools } from "./editor";
import { inputClass } from "./styles";
import { Field } from "./ui";

export type PriceRow = {
  id: string;
  category: PriceCategory;
  name: string;
  note: string | null;
  pricing: Pricing;
  priceKobo: number;
  priceMaxKobo: number | null;
  showPrice: boolean;
  visible: boolean;
  bookable: boolean;
};

const pricingLabels: Record<Pricing, string> = {
  fixed: "Fixed price (₦14,000)",
  from: "Starting price (from ₦14,000)",
  range: "Price range (₦18,000 to ₦23,000)",
};

const naira = (kobo: number | null | undefined) => (kobo ? String(kobo / 100) : "");

function PriceFields({ item, category }: { item?: PriceRow; category?: PriceCategory }) {
  return (
    <>
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name">
          <input name="name" required maxLength={60} defaultValue={item?.name} className={inputClass} />
        </Field>
        <Field label="Group">
          <select name="category" defaultValue={item?.category ?? category ?? "lashes"} className={inputClass}>
            {(Object.keys(priceCategoryLabels) as PriceCategory[]).map((c) => (
              <option key={c} value={c}>
                {priceCategoryLabels[c]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Small note (optional)" hint="Shows under the name, e.g. “Ombré + microblading”.">
        <input name="note" maxLength={80} defaultValue={item?.note ?? ""} className={inputClass} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Price shows as">
          <select name="pricing" defaultValue={item?.pricing ?? "fixed"} className={inputClass}>
            {(Object.keys(pricingLabels) as Pricing[]).map((p) => (
              <option key={p} value={p}>
                {pricingLabels[p]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Price (₦)" hint="Lowest price for a range.">
          <input
            name="price"
            inputMode="numeric"
            required
            defaultValue={item ? String(item.priceKobo / 100) : ""}
            className={inputClass}
          />
        </Field>
        <Field label="Highest price (₦)" hint="Only for a range.">
          <input name="priceMax" inputMode="numeric" defaultValue={naira(item?.priceMaxKobo)} className={inputClass} />
        </Field>
      </div>
      <div className="flex flex-col gap-3">
        <Checkbox name="showPrice" label="Show price" defaultChecked={item?.showPrice ?? true} hint="Untick to show “price on enquiry”." />
        <Checkbox name="visible" label="Show on the site" defaultChecked={item?.visible ?? true} />
        <Checkbox
          name="bookable"
          label="Can be booked online"
          defaultChecked={item?.bookable ?? true}
          hint="Untick for shop items: they show in the list but not in the booking form."
        />
      </div>
    </>
  );
}

export function PriceList({ items }: { items: PriceRow[] }) {
  const categories = (Object.keys(priceCategoryLabels) as PriceCategory[]).filter((c) =>
    items.some((p) => p.category === c),
  );
  return (
    <div className="flex flex-col gap-10">
      {categories.map((c) => {
        const group = items.filter((p) => p.category === c);
        return (
          <section key={c} className="flex flex-col gap-2">
            <h2 className="font-display text-2xl">{priceCategoryLabels[c]}</h2>
            <ul className="flex flex-col divide-y divide-line border-y border-line">
              {group.map((item, i) => (
                <EditorRow
                  key={item.id}
                  title={item.name}
                  meta={itemPriceLabel(item)}
                  hidden={!item.visible}
                  tools={
                    <RowTools
                      name={item.name}
                      isFirst={i === 0}
                      isLast={i === group.length - 1}
                      onMove={(d) => movePriceItem(item.id, d)}
                      onDelete={() => deletePriceItem(item.id)}
                    />
                  }
                >
                  <EditorForm action={updatePriceItem} submitLabel="SAVE">
                    <PriceFields item={item} />
                  </EditorForm>
                </EditorRow>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function AddPriceForm() {
  return (
    <EditorForm action={createPriceItem} submitLabel="ADD PRICE" pendingLabel="ADDING…" resetOnSuccess>
      <PriceFields />
    </EditorForm>
  );
}
