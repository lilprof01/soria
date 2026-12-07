"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, X } from "lucide-react";
import { useBooking } from "@/components/booking/booking-provider";
import { itemsFromIds, quote } from "@/lib/booking";
import { formatNaira } from "@/lib/utils";

/** Sticky bar that appears once services are selected from the price list. */
export function SelectionBar({ hidden }: { hidden: boolean }) {
  const { items: bookable, config, selected, clear, openBooking } = useBooking();
  const items = itemsFromIds(bookable, selected);
  const q = quote(items, config.booking.depositPercent);
  const show = items.length > 0 && !hidden;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="region"
          aria-label="Selected services"
          initial={{ y: "120%" }}
          animate={{ y: 0 }}
          exit={{ y: "120%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="fixed inset-x-3 bottom-3 z-[45] mx-auto flex max-w-[620px] items-center gap-3 border border-white/10 bg-night p-2 pl-4 text-cream shadow-[0_18px_50px_rgba(0,0,0,0.35)] sm:bottom-6 sm:pl-6"
        >
          <button
            type="button"
            onClick={clear}
            aria-label="Clear selected services"
            className="grid size-9 shrink-0 place-items-center rounded-full text-cream/70 transition-colors hover:bg-white/10 hover:text-cream"
          >
            <X className="size-4" />
          </button>
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="text-[14px] font-medium">
              {items.length} service{items.length > 1 ? "s" : ""} selected
            </span>
            <span className="truncate text-[12px] text-cream/65">
              {q.hasPrice
                ? `${q.isMinimum ? "from " : ""}${formatNaira(q.totalKobo)}`
                : items.map((i) => i.name).join(", ")}
            </span>
          </div>
          <button
            type="button"
            onClick={() => openBooking()}
            className="inline-flex h-12 shrink-0 items-center gap-2 bg-accent px-5 text-[12px] font-semibold tracking-[0.22em] text-on-accent transition-colors duration-300 hover:bg-cream sm:px-7"
          >
            BOOK <ArrowRight className="size-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
