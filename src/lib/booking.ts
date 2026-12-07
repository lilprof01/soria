import type { BookingSettings, DayHours, Payment, PriceItem } from "@/content/site";
import { formatNaira, whatsappLink } from "@/lib/utils";

/**
 * Booking maths. Pure functions: settings and the price list are passed in (they come
 * from the DB via src/server/content, see BookingProvider), never imported from site.ts.
 */

/** Price items a customer can book (everything except the in-studio shop). */
export function bookableItems(priceList: PriceItem[]) {
  return priceList.filter((p) => p.visible && p.bookable).sort((a, b) => a.sortOrder - b.sortOrder);
}

export function itemsFromIds(items: PriceItem[], ids: string[]): PriceItem[] {
  const byId = new Map(items.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is PriceItem => Boolean(p));
}

/** Hourly start times for one day's hours: opening time to one hour before closing. */
function hoursToSlots(day: DayHours | undefined) {
  if (!day || day.closed) return [];
  const first = Math.ceil(day.opensMin / 60);
  const last = Math.floor(day.closesMin / 60) - 1;
  return last < first ? [] : Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

/** Start times on a date (YYYY-MM-DD), e.g. [8, 9, ..., 19]; [] when the studio is closed. */
export function daySlots(booking: BookingSettings, dateKey: string) {
  const weekday = new Date(`${dateKey}T00:00:00Z`).getUTCDay();
  return hoursToSlots(booking.week.find((d) => d.weekday === weekday));
}

/** Earliest and latest start time across the week, or null when every day is closed. */
export function weekSlotRange(week: DayHours[]) {
  const all = week.flatMap((d) => hoursToSlots(d));
  return all.length ? { first: Math.min(...all), last: Math.max(...all) } : null;
}

/** 8 → "8am", 12 → "12pm", 19 → "7pm". */
export function hourLabel(hour: number) {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}${hour < 12 ? "am" : "pm"}`;
}

/** Today's date (YYYY-MM-DD) and current hour in the studio's time zone. */
export function studioNow(timeZone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
}

/**
 * Bookable dates (YYYY-MM-DD): `daysAhead` calendar days from today (from tomorrow once
 * today's last slot has started), closed days left out.
 */
export function bookableDates(booking: BookingSettings, now = new Date()) {
  const { date, hour } = studioNow(booking.timeZone, now);
  const [y, m, d] = date.split("-").map(Number);
  const start = daySlots(booking, date).some((h) => h > hour) ? 0 : 1;
  return Array.from({ length: booking.daysAhead }, (_, i) =>
    new Date(Date.UTC(y, m - 1, d + start + i)).toISOString().slice(0, 10),
  ).filter((key) => daySlots(booking, key).length > 0);
}

/** A slot is open when it is a start time for that day and, today, the hour has not started. */
export function isSlotOpen(booking: BookingSettings, dateKey: string, hour: number, now = new Date()) {
  if (!daySlots(booking, dateKey).includes(hour)) return false;
  const today = studioNow(booking.timeZone, now);
  return dateKey !== today.date || hour > today.hour;
}

const dayFmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-NG", { timeZone: "UTC", ...opts });
const longFmt = dayFmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const weekdayFmt = dayFmt({ weekday: "short" });
const monthFmt = dayFmt({ month: "short" });

const asDate = (key: string) => new Date(`${key}T00:00:00Z`);

export function dateParts(key: string) {
  const d = asDate(key);
  return { weekday: weekdayFmt.format(d), day: d.getUTCDate(), month: monthFmt.format(d) };
}

export function longDate(key: string) {
  return longFmt.format(asDate(key));
}

export function itemPriceLabel(
  item: Pick<PriceItem, "showPrice" | "pricing" | "priceKobo"> & { priceMaxKobo?: number | null },
) {
  if (!item.showPrice) return "price on enquiry";
  if (item.pricing === "range" && item.priceMaxKobo)
    return `${formatNaira(item.priceKobo)} to ${formatNaira(item.priceMaxKobo)}`;
  return `${item.pricing === "from" ? "from " : ""}${formatNaira(item.priceKobo)}`;
}

/**
 * Totals use the listed (lowest) price. `isMinimum` is true when any item is
 * "from"/range or has no listed price, so the studio confirms the final amount.
 */
export function quote(
  items: Pick<PriceItem, "showPrice" | "priceKobo" | "pricing">[],
  depositPercent: number,
) {
  const priced = items.filter((p) => p.showPrice);
  const totalKobo = priced.reduce((sum, p) => sum + p.priceKobo, 0);
  const depositKobo = Math.ceil((totalKobo * depositPercent) / 100 / 100) * 100;
  const isMinimum = items.some((p) => !p.showPrice || p.pricing !== "fixed");
  return { totalKobo, depositKobo, isMinimum, hasPrice: priced.length > 0 };
}

export type BookingDetails = {
  items: PriceItem[];
  dateKey: string;
  hour: number;
  name: string;
  note: string;
  /** Saved booking's reference (SOR-…); absent when the save failed or is still running. */
  reference?: string;
};

/** Studio settings the WhatsApp booking message needs. */
export type BookingConfig = { booking: BookingSettings; payment: Payment; whatsapp: string };

export function bookingWhatsappLink(
  { items, dateKey, hour, name, note, reference }: BookingDetails,
  { booking, payment, whatsapp }: BookingConfig,
) {
  const q = quote(items, booking.depositPercent);
  const from = q.isMinimum ? "from " : "";
  const lines = [
    `Hi Soria, I'd like to book an appointment.`,
    ``,
    ...(reference ? [`Booking ref: ${reference}`] : []),
    `Name: ${name.trim()}`,
    `Date: ${longDate(dateKey)}`,
    `Time: ${hourLabel(hour)}`,
    ``,
    `Services:`,
    ...items.map((p) => `• ${p.name} (${itemPriceLabel(p)})`),
  ];
  if (q.hasPrice) {
    lines.push(``, `Estimated total: ${from}${formatNaira(q.totalKobo)}`);
    lines.push(
      `Deposit paid (${booking.depositPercent}%): ${formatNaira(q.depositKobo)} to ${payment.bankName} ${payment.accountNumber}`,
    );
  }
  if (note.trim()) lines.push(``, `Note: ${note.trim()}`);
  lines.push(
    ``,
    q.hasPrice
      ? `I'm attaching my proof of payment in this chat.`
      : `Please let me know the deposit amount so I can pay and lock in my slot.`,
  );
  return whatsappLink(whatsapp, lines.join("\n"));
}
