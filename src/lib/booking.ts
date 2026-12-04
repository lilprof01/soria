import { booking, payment, priceList, type PriceItem } from "@/content/site";
import { formatNaira, whatsappLink } from "@/lib/utils";

/** Price items a customer can book (everything except the in-studio shop). */
export const bookableItems = priceList
  .filter((p) => p.visible && p.category !== "retail")
  .sort((a, b) => a.sortOrder - b.sortOrder);

const byId = new Map(bookableItems.map((p) => [p.id, p]));

export function itemsFromIds(ids: string[]): PriceItem[] {
  return ids.map((id) => byId.get(id)).filter((p): p is PriceItem => Boolean(p));
}

/** Hourly start times, e.g. [8, 9, ..., 19]. */
export const slotHours = Array.from(
  { length: booking.lastHour - booking.firstHour + 1 },
  (_, i) => booking.firstHour + i,
);

/** 8 → "8am", 12 → "12pm", 19 → "7pm". */
export function hourLabel(hour: number) {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}${hour < 12 ? "am" : "pm"}`;
}

/** Today's date (YYYY-MM-DD) and current hour in the studio's time zone. */
export function studioNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: booking.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
}

/** Bookable dates (YYYY-MM-DD) from today; today is dropped once its last slot has passed. */
export function bookableDates(now = new Date()) {
  const { date, hour } = studioNow(now);
  const [y, m, d] = date.split("-").map(Number);
  const start = hour >= booking.lastHour ? 1 : 0;
  return Array.from({ length: booking.daysAhead }, (_, i) => {
    const dt = new Date(Date.UTC(y, m - 1, d + start + i));
    return dt.toISOString().slice(0, 10);
  });
}

/** A slot is open unless it is today and the hour has already started. */
export function isSlotOpen(dateKey: string, hour: number, now = new Date()) {
  const today = studioNow(now);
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

export function itemPriceLabel(item: PriceItem) {
  if (!item.showPrice) return "price on enquiry";
  if (item.pricing === "range" && item.priceMaxKobo)
    return `${formatNaira(item.priceKobo)} – ${formatNaira(item.priceMaxKobo)}`;
  return `${item.pricing === "from" ? "from " : ""}${formatNaira(item.priceKobo)}`;
}

/**
 * Totals use the listed (lowest) price. `isMinimum` is true when any item is
 * "from"/range or has no listed price, so the studio confirms the final amount.
 */
export function quote(items: PriceItem[]) {
  const priced = items.filter((p) => p.showPrice);
  const totalKobo = priced.reduce((sum, p) => sum + p.priceKobo, 0);
  const depositKobo = Math.ceil((totalKobo * booking.depositPercent) / 100 / 100) * 100;
  const isMinimum = items.some((p) => !p.showPrice || p.pricing !== "fixed");
  return { totalKobo, depositKobo, isMinimum, hasPrice: priced.length > 0 };
}

export type BookingDetails = {
  items: PriceItem[];
  dateKey: string;
  hour: number;
  name: string;
  note: string;
};

export function bookingWhatsappLink({ items, dateKey, hour, name, note }: BookingDetails) {
  const q = quote(items);
  const from = q.isMinimum ? "from " : "";
  const lines = [
    `Hi Soria, I'd like to book an appointment.`,
    ``,
    `Name: ${name.trim()}`,
    `Date: ${longDate(dateKey)}`,
    `Time: ${hourLabel(hour)}`,
    ``,
    `Services:`,
    ...items.map((p) => `• ${p.name} (${itemPriceLabel(p)})`),
  ];
  if (q.hasPrice) {
    lines.push(``, `Estimated total: ${from}${formatNaira(q.totalKobo)}`);
    lines.push(`${booking.depositPercent}% deposit: ${from}${formatNaira(q.depositKobo)}`);
  }
  if (note.trim()) lines.push(``, `Note: ${note.trim()}`);
  lines.push(
    ``,
    `I'll pay the deposit to ${payment.bankName} (${payment.accountNumber}) and send proof of payment here.`,
  );
  return whatsappLink(lines.join("\n"));
}

export function proofWhatsappLink(details: Pick<BookingDetails, "dateKey" | "hour" | "name">) {
  return whatsappLink(
    `Hi Soria, this is ${details.name.trim()}. Here is my proof of payment for the ${booking.depositPercent}% deposit for my booking on ${longDate(details.dateKey)} at ${hourLabel(details.hour)}.`,
  );
}
