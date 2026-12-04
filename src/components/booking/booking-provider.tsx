"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { BookingDialog } from "@/components/booking/booking-dialog";
import { SelectionBar } from "@/components/booking/selection-bar";
import type { PriceCategory } from "@/content/site";

type BookingContextValue = {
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

export function BookingProvider({ children }: { children: React.ReactNode }) {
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
      selected,
      isSelected: (id) => selected.includes(id),
      toggle,
      remove,
      clear,
      openBooking,
    }),
    [selected, toggle, remove, clear, openBooking],
  );

  return (
    <BookingContext.Provider value={value}>
      {children}
      <SelectionBar hidden={open} />
      <BookingDialog open={open} onOpenChange={setOpen} initialCategory={category} />
    </BookingContext.Provider>
  );
}
