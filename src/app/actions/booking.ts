"use server";

import { clientIpHash } from "@/server/auth/lockout";
import { bookingInputSchema, isRateLimited, saveBooking, type BookingInput } from "@/server/bookings";

export type CreateBookingResult = { reference: string } | { reference: null };

/**
 * Called from the booking dialog at CONTINUE TO PAYMENT. Never throws and never tells the
 * client why it failed: the dialog carries on to WhatsApp either way, just without a reference.
 */
export async function createBooking(input: BookingInput): Promise<CreateBookingResult> {
  try {
    const parsed = bookingInputSchema.safeParse(input);
    if (!parsed.success) return { reference: null };
    // Bot filled the hidden field: pretend nothing happened.
    if (parsed.data.website) return { reference: null };

    const ipHash = await clientIpHash();
    if (await isRateLimited(ipHash)) {
      console.warn("[booking] rate limited");
      return { reference: null };
    }

    const result = await saveBooking(parsed.data, ipHash);
    if (!result.ok) {
      console.warn("[booking] rejected:", result.reason);
      return { reference: null };
    }
    return { reference: result.reference };
  } catch (error) {
    console.error("[booking] save failed", error);
    return { reference: null };
  }
}
