import type { Metadata } from "next";
import Link from "next/link";
import { BookingControls } from "@/components/admin/bookings";
import { buttonClass, inputClass } from "@/components/admin/styles";
import { booking as bookingSettings } from "@/content/site";
import type { Prisma } from "@/generated/prisma/client";
import { hourLabel, itemPriceLabel } from "@/lib/booking";
import { formatPhone } from "@/lib/phone";
import { cn, formatNaira } from "@/lib/utils";
import {
  type BookingFilter,
  bookingFilters,
  bookingFilterWhere,
  isBookingFilter,
  studioToday,
} from "@/server/admin/booking-filters";
import { ANY_ROLE, requireRole } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Bookings" };

const views = {
  upcoming: "Upcoming",
  past: "Past",
  all: "All",
} as const;
type View = keyof typeof views;

const LIMIT = 100;

const dayFormat = new Intl.DateTimeFormat("en-NG", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC", // @db.Date values are midnight UTC
});
const sentFormat = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: bookingSettings.timeZone,
});

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  await requireRole(ANY_ROLE, "/admin/bookings");
  const sp = await searchParams;
  const view: View = typeof sp.view === "string" && sp.view in views ? (sp.view as View) : "upcoming";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  // A quick filter (from the overview tiles) replaces the view tabs.
  const filter: BookingFilter | null = isBookingFilter(sp.filter) ? sp.filter : null;

  const today = studioToday();
  const where: Prisma.BookingWhereInput = filter ? bookingFilterWhere(filter, today) : {};
  if (!filter && view === "upcoming") Object.assign(where, { date: { gte: today }, status: { not: "CANCELLED" } });
  if (!filter && view === "past") where.date = { lt: today };
  if (q) {
    const digits = q.replace(/\D/g, "");
    where.OR = [
      { reference: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
      // Match the significant digits so 0803…, 803… and +234803… all find the same number.
      ...(digits.length >= 4 ? [{ phone: { contains: digits.replace(/^(234|0)/, "") } }] : []),
    ];
  }

  const bookings = await getDb().booking.findMany({
    where,
    orderBy:
      filter || view === "upcoming"
        ? [{ date: "asc" }, { startHour: "asc" }]
        : view === "past"
          ? [{ date: "desc" }, { startHour: "desc" }]
          : [{ createdAt: "desc" }],
    take: LIMIT,
    include: {
      items: { orderBy: { id: "asc" } },
      handledBy: { select: { name: true } },
    },
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-4xl md:text-5xl">Bookings</h1>
        <p className="text-[15px] text-muted">
          Requests from the website. The client sends the same reference on WhatsApp with their
          proof of payment.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex gap-1" aria-label="Which bookings">
          {(Object.keys(views) as View[]).map((v) => (
            <Link
              key={v}
              href={`/admin/bookings?view=${v}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              aria-current={!filter && v === view ? "page" : undefined}
              className={cn(
                "flex h-10 items-center px-4 text-[15px] transition-colors",
                !filter && v === view ? "bg-accent text-on-accent" : "border border-line hover:border-accent",
              )}
            >
              {views[v]}
            </Link>
          ))}
        </nav>
        <form action="/admin/bookings" className="flex gap-2">
          <input type="hidden" name="view" value={view} />
          {filter && <input type="hidden" name="filter" value={filter} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Reference, name or phone"
            aria-label="Search bookings"
            className={cn(inputClass, "h-10 sm:w-64")}
          />
          <button type="submit" className={cn(buttonClass.quiet, "h-10 px-4")}>
            SEARCH
          </button>
        </form>
      </div>

      {filter && (
        <p className="-mt-4 text-[15px] text-muted">
          Showing: <span className="text-ink">{bookingFilters[filter]}</span> ·{" "}
          <Link href={`/admin/bookings${q ? `?q=${encodeURIComponent(q)}` : ""}`} className="underline underline-offset-4 hover:text-accent-ink">
            Show all
          </Link>
        </p>
      )}

      {bookings.length === 0 ? (
        <p className="border-y border-line py-10 text-center text-[15px] text-muted">
          {q ? `No bookings match "${q}".` : filter ? `Nothing here right now.` : view === "upcoming" ? "No upcoming bookings." : "No bookings yet."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {bookings.map((b) => {
            const from = b.totalIsMinimum ? "from " : "";
            const hasPrice = b.items.some((i) => i.showPrice);
            return (
              <li key={b.id} className="flex flex-col gap-4 py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="text-[17px]">
                    {dayFormat.format(b.date)} · {hourLabel(b.startHour)}
                    {b.status === "NEW" && (
                      <span className="ml-3 bg-accent px-2 py-0.5 align-middle text-[11px] font-semibold tracking-[0.18em] text-on-accent">
                        NEW
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-[14px] text-muted">{b.reference}</p>
                </div>

                <div className="flex flex-col gap-1 text-[15px]">
                  <p>
                    {b.name} ·{" "}
                    <a href={`tel:${b.phone}`} className="underline-offset-4 hover:underline">
                      {formatPhone(b.phone)}
                    </a>{" "}
                    ·{" "}
                    <a
                      href={`https://wa.me/${b.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener"
                      className="text-accent-ink underline-offset-4 hover:underline"
                    >
                      WhatsApp
                    </a>
                  </p>
                  <ul className="text-muted">
                    {b.items.map((i) => (
                      <li key={i.id}>
                        {i.name} ({itemPriceLabel(i)})
                      </li>
                    ))}
                  </ul>
                  {hasPrice && (
                    <p>
                      Total {from}
                      {formatNaira(b.totalKobo)} · {b.depositPercent}% deposit {from}
                      {formatNaira(b.depositKobo)}
                    </p>
                  )}
                  {b.note && <p className="mt-1 border-l-2 border-accent/50 pl-3 text-muted">{b.note}</p>}
                </div>

                <BookingControls id={b.id} status={b.status} depositStatus={b.depositStatus} />

                <p className="text-[13px] text-muted">
                  Sent {sentFormat.format(b.createdAt)}
                  {b.handledBy && ` · last changed by ${b.handledBy.name}`}
                </p>
              </li>
            );
          })}
        </ul>
      )}
      {bookings.length === LIMIT && (
        <p className="text-[14px] text-muted">
          Showing the first {LIMIT}. Search by reference, name or phone to find older ones.
        </p>
      )}
    </div>
  );
}
