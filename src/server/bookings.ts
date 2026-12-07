import "server-only";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { bookableDates, isSlotOpen, quote, slotHours } from "@/lib/booking";
import { normalizePhone } from "@/lib/phone";
import { getSettings } from "@/server/content/settings";
import { getDb } from "@/server/db";

/** What the booking dialog sends at CONTINUE TO PAYMENT. Prices never come from the client. */
export const bookingInputSchema = z.object({
  itemIds: z.array(z.string().min(1).max(64)).min(1).max(30),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hour: z.number().int().min(0).max(23),
  name: z.string().trim().min(2).max(60),
  phone: z
    .string()
    .max(30)
    .transform((v, ctx) => {
      const e164 = normalizePhone(v);
      if (!e164) {
        ctx.addIssue({ code: "custom", message: "Invalid phone number" });
        return z.NEVER;
      }
      return e164;
    }),
  note: z.string().trim().max(400),
  /** Honeypot: a hidden field people never see. Anything in it means a bot. */
  website: z.string().max(200).optional(),
});

export type BookingInput = z.input<typeof bookingInputSchema>;

/** Per IP (hashed): enough for a real customer who edits and re-sends a few times. */
const RATE_LIMITS = [
  { windowMs: 60 * 60 * 1000, max: 5 },
  { windowMs: 24 * 60 * 60 * 1000, max: 12 },
];

export async function isRateLimited(ipHash: string): Promise<boolean> {
  const db = getDb();
  const counts = await Promise.all(
    RATE_LIMITS.map(({ windowMs }) =>
      db.booking.count({ where: { ipHash, createdAt: { gte: new Date(Date.now() - windowMs) } } }),
    ),
  );
  return counts.some((n, i) => n >= RATE_LIMITS[i].max);
}

// No 0/O, 1/I/L: the reference is read out and typed by people.
const REF_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

function newReference(): string {
  let code = "";
  for (let i = 0; i < 5; i++) code += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return `SOR-${code}`;
}

type SaveResult = { ok: true; reference: string } | { ok: false; reason: string };

/**
 * Re-checks the slot against the studio settings and re-prices every item from the DB,
 * then stores the booking with a snapshot of each item. Throws only on DB errors.
 */
export async function saveBooking(
  input: z.output<typeof bookingInputSchema>,
  ipHash: string,
): Promise<SaveResult> {
  const { booking: settings } = await getSettings();
  if (!bookableDates(settings).includes(input.dateKey)) return { ok: false, reason: "date" };
  if (!slotHours(settings).includes(input.hour) || !isSlotOpen(settings, input.dateKey, input.hour)) {
    return { ok: false, reason: "time" };
  }

  const db = getDb();
  const ids = [...new Set(input.itemIds)];
  const rows = await db.priceItem.findMany({
    where: { id: { in: ids }, visible: true, bookable: true },
  });
  if (rows.length !== ids.length) return { ok: false, reason: "items" };
  // Keep the customer's picking order, like the WhatsApp message.
  const byId = new Map(rows.map((r) => [r.id, r]));
  const items = ids.map((id) => byId.get(id)!);

  const q = quote(items, settings.depositPercent);

  for (let attempt = 0; attempt < 4; attempt++) {
    const reference = newReference();
    try {
      await db.booking.create({
        data: {
          reference,
          name: input.name,
          phone: input.phone,
          date: new Date(`${input.dateKey}T00:00:00Z`),
          startHour: input.hour,
          totalKobo: q.totalKobo,
          totalIsMinimum: q.isMinimum,
          depositPercent: settings.depositPercent,
          depositKobo: q.depositKobo,
          note: input.note || null,
          ipHash,
          items: {
            create: items.map((r) => ({
              priceItemId: r.id,
              category: r.category,
              name: r.name,
              pricing: r.pricing,
              priceKobo: r.priceKobo,
              priceMaxKobo: r.priceMaxKobo,
              showPrice: r.showPrice,
            })),
          },
        },
        select: { id: true },
      });
      return { ok: true, reference };
    } catch (error) {
      // Unique clash on the reference: try another code.
      if ((error as { code?: string }).code === "P2002") continue;
      throw error;
    }
  }
  return { ok: false, reason: "reference" };
}
