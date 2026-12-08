import type { Metadata } from "next";
import Link from "next/link";
import { BookingCard, BookingToolbar } from "@/components/admin/bookings";
import { booking as bookingSettings } from "@/content/site";
import type { Prisma } from "@/generated/prisma/client";
import type { BookingStatus, DepositStatus } from "@/generated/prisma/enums";
import { hourLabel, itemPriceLabel } from "@/lib/booking";
import { type InboxParams, inboxHref, sortLabels } from "@/lib/booking-inbox";
import { bookingStatusLabel, depositStatusLabel } from "@/lib/booking-status";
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
  const status = typeof sp.status === "string" && sp.status in bookingStatusLabel ? (sp.status as BookingStatus) : null;
  const deposit =
    typeof sp.deposit === "string" && sp.deposit in depositStatusLabel ? (sp.deposit as DepositStatus) : null;
  const sort = typeof sp.sort === "string" && sp.sort in sortLabels ? (sp.sort as keyof typeof sortLabels) : null;
  const params: InboxParams = { view, q, filter, status, deposit, sort };

  const today = studioToday();
  const where: Prisma.BookingWhereInput = filter ? bookingFilterWhere(filter, today) : {};
  if (!filter && view === "upcoming") Object.assign(where, { date: { gte: today }, status: { not: "CANCELLED" } });
  if (!filter && view === "past") where.date = { lt: today };
  // Status filters win over the view's "hide cancelled" rule, so Cancelled can be picked.
  if (status) where.status = status;
  if (deposit) where.depositStatus = deposit;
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
    orderBy: orderFor(sort ?? (filter || view === "upcoming" ? "soonest" : view === "past" ? "latest" : "sent")),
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

      <div className="flex flex-col gap-4">
        <nav className="flex gap-1" aria-label="Which bookings">
          {(Object.keys(views) as View[]).map((v) => (
            <Link
              key={v}
              href={inboxHref({ ...params, view: v, filter: null })}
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
        <BookingToolbar params={params} />
      </div>

      {filter && (
        <p className="-mt-4 text-[15px] text-muted">
          Showing: <span className="text-ink">{bookingFilters[filter]}</span> ·{" "}
          <Link href={inboxHref({ ...params, view: "", filter: null })} className="underline underline-offset-4 hover:text-accent-ink">
            Show all
          </Link>
        </p>
      )}

      {bookings.length === 0 ? (
        <p className="border-y border-line py-10 text-center text-[15px] text-muted">
          {q ? `No bookings match "${q}".` : status || deposit ? "No bookings match these filters." : filter ? `Nothing here right now.` : view === "upcoming" ? "No upcoming bookings." : "No bookings yet."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {bookings.map((b) => {
            const from = b.totalIsMinimum ? "from " : "";
            const hasPrice = b.items.some((i) => i.showPrice);
            return (
              <BookingCard
                key={b.id}
                id={b.id}
                status={b.status}
                depositStatus={b.depositStatus}
                when={`${dayFormat.format(b.date)} · ${hourLabel(b.startHour)}`}
                reference={b.reference}
                footer={
                  <p className="text-[13px] text-muted">
                    Sent {sentFormat.format(b.createdAt)}
                    {b.handledBy && ` · last changed by ${b.handledBy.name}`}
                  </p>
                }
              >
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
              </BookingCard>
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

function orderFor(sort: keyof typeof sortLabels): Prisma.BookingOrderByWithRelationInput[] {
  switch (sort) {
    case "soonest":
      return [{ date: "asc" }, { startHour: "asc" }];
    case "latest":
      return [{ date: "desc" }, { startHour: "desc" }];
    case "sent":
      return [{ createdAt: "desc" }];
  }
}
