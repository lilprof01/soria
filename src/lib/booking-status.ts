import type { BookingStatus, DepositStatus } from "@/generated/prisma/enums";

/** Labels for the admin inbox. Plain module so server and client components can share it. */
export const bookingStatusLabel: Record<BookingStatus, string> = {
  NEW: "New",
  CONFIRMED: "Confirmed",
  DONE: "Done",
  NO_SHOW: "No show",
  CANCELLED: "Cancelled",
};

export const depositStatusLabel: Record<DepositStatus, string> = {
  UNPAID: "Not paid",
  CLAIMED: "Says paid (check proof)",
  RECEIVED: "Received",
  REFUNDED: "Refunded",
};
