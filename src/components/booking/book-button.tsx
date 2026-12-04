"use client";

import { useBooking } from "@/components/booking/booking-provider";
import type { PriceCategory } from "@/content/site";

type Props = Omit<React.ComponentProps<"button">, "type" | "onClick"> & {
  category?: PriceCategory;
  onBeforeOpen?: () => void;
};

/** Opens the booking engine. Usable from server components. */
export function BookButton({ category, onBeforeOpen, ...props }: Props) {
  const { openBooking } = useBooking();
  return (
    <button
      type="button"
      onClick={() => {
        onBeforeOpen?.();
        openBooking({ category });
      }}
      {...props}
    />
  );
}
