"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { BookingDialog } from "@/components/booking/booking-dialog";
import { SelectionBar } from "@/components/booking/selection-bar";
import type { PriceCategory, PriceItem, SiteContent } from "@/content/site";
import { bookableItems, type BookingConfig } from "@/lib/booking";

/** Studio settings and prices the booking engine needs, read on the server (src/server/content). */
export type BookingContent = Pick<SiteContent, "booking" | "payment" | "priceList"> & { whatsapp: string };

type BookingContextValue = {
  /** Bookable price items in display order. */
  items: PriceItem[];
  config: BookingConfig;
  selected: string[];
  isSelected: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  /** Opens the booking engine; `category` opens its service picker on that group. */
  openBooking: (opts?: { category?: PriceCategory }) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used inside <BookingProvider>");
  return ctx;
}

export function BookingProvider({
  content,
  children,
}: {
  content: BookingContent;
  children: React.ReactNode;
}) {
  const { booking, payment, priceList, whatsapp } = content;
  const items = useMemo(() => bookableItems(priceList), [priceList]);
  const config = useMemo<BookingConfig>(() => ({ booking, payment, whatsapp }), [booking, payment, whatsapp]);
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<PriceCategory | undefined>();

  const toggle = useCallback(
    (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),
    [],
  );
  const remove = useCallback((id: string) => setSelected((s) => s.filter((x) => x !== id)), []);
  const clear = useCallback(() => setSelected([]), []);
  const openBooking = useCallback((opts?: { category?: PriceCategory }) => {
    setCategory(opts?.category);
    setOpen(true);
  }, []);

  const value = useMemo<BookingContextValue>(
    () => ({
      items,
      config,
      selected,
      isSelected: (id) => selected.includes(id),
      toggle,
      remove,
      clear,
      openBooking,
    }),
    [items, config, selected, toggle, remove, clear, openBooking],
  );

  return (
    <BookingContext.Provider value={value}>
      {children}
      <SelectionBar hidden={open} />
      <BookingDialog open={open} onOpenChange={setOpen} initialCategory={category} />
    </BookingContext.Provider>
  );
}
