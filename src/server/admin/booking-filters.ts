import "server-only";
import { booking as bookingSettings } from "@/content/site";
import type { Prisma } from "@/generated/prisma/client";
import { studioNow } from "@/lib/booking";

/**
 * Quick filters shared by the overview tiles and the bookings inbox, so a tile's number
 * always matches the list it opens.
 */
export const bookingFilters = {
  new: "New requests",
  today: "Today",
  week: "Next 7 days",
  claimed: "Deposits to check",
} as const;
export type BookingFilter = keyof typeof bookingFilters;

export function isBookingFilter(value: unknown): value is BookingFilter {
  return typeof value === "string" && value in bookingFilters;
}

/** Studio "today" as the midnight-UTC Date that @db.Date columns hold. */
export function studioToday(now = new Date()) {
  return new Date(`${studioNow(bookingSettings.timeZone, now).date}T00:00:00Z`);
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 86_400_000);
}

export function bookingFilterWhere(filter: BookingFilter, today = studioToday()): Prisma.BookingWhereInput {
  switch (filter) {
    case "new":
      return { status: "NEW" };
    case "today":
      return { date: today, status: { not: "CANCELLED" } };
    case "week":
      return { date: { gte: today, lt: addDays(today, 7) }, status: { not: "CANCELLED" } };
    case "claimed":
      return { depositStatus: "CLAIMED", status: { not: "CANCELLED" } };
  }
}
