"use client";

import { Check, Plus } from "lucide-react";
import { useBooking } from "@/components/booking/booking-provider";
import type { PriceItem } from "@/content/site";
import { cn, formatNaira } from "@/lib/utils";

/** Class for the <li> around a PriceRowContent. */
export const priceRowClass = "flex items-end gap-4 border-b border-line/70 py-5";

function PriceValue({ item }: { item: PriceItem }) {
  if (!item.showPrice) return <>Enquire</>;
  if (item.pricing === "range" && item.priceMaxKobo) {
    return (
      <>
        {formatNaira(item.priceKobo)} to {formatNaira(item.priceMaxKobo)}
      </>
    );
  }
  return (
    <>
      {item.pricing === "from" && (
        <span className="mr-1 text-[11px] tracking-[0.18em] text-muted">FROM</span>
      )}
      {formatNaira(item.priceKobo)}
    </>
  );
}

/** Name, dotted leader, price and the +/✓ booking toggle of one price list row. */
export function PriceRowContent({ item }: { item: PriceItem }) {
  const { isSelected, toggle } = useBooking();
  const selected = isSelected(item.id);
  return (
    <>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-tight">
          {item.name}
        </span>
        {item.note && <span className="text-[13px] text-muted">{item.note}</span>}
      </div>
      <span
        aria-hidden
        className="mb-2 hidden flex-1 border-b border-dotted border-muted/40 sm:block"
      />
      <span className="ml-auto shrink-0 text-right text-[15px] font-medium sm:ml-0">
        <PriceValue item={item} />
      </span>
      {item.bookable && (
        <button
          type="button"
          onClick={() => toggle(item.id)}
          aria-pressed={selected}
          aria-label={`${selected ? "Remove" : "Add"} ${item.name} ${selected ? "from" : "to"} booking`}
          className={cn(
            "grid size-9 shrink-0 place-items-center self-center rounded-full border transition-colors duration-300",
            selected
              ? "border-accent bg-accent text-on-accent"
              : "border-ink/20 hover:border-accent hover:text-accent-ink",
          )}
        >
          {selected ? <Check className="size-4" /> : <Plus className="size-4" />}
        </button>
      )}
    </>
  );
}
