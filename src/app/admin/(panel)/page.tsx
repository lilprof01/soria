import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/admin/skeleton";
import { booking as bookingSettings } from "@/content/site";
import { hourLabel } from "@/lib/booking";
import { bookingStatusLabel } from "@/lib/booking-status";
import { cn, formatNaira } from "@/lib/utils";
import {
  type BookingFilter,
  addDays,
  bookingFilters,
  bookingFilterWhere,
  studioToday,
} from "@/server/admin/booking-filters";
import { ANY_ROLE, MANAGERS, requireRole } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Overview" };

const UPCOMING_LIMIT = 5;
const ACTIVITY_LIMIT = 8;

const todayFormat = new Intl.DateTimeFormat("en-NG", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC", // studioToday() is midnight UTC of the studio's date
});
const dayFormat = new Intl.DateTimeFormat("en-NG", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-NG", { month: "long", timeZone: "UTC" });
const whenFormat = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: bookingSettings.timeZone,
});

const sectionTitle = "text-[12px] font-semibold tracking-[0.22em] text-muted";
/** Hairline grid: the gap shows the border colour between tiles. */
const tileGrid = "grid gap-px border border-line bg-line";

export default async function AdminHome() {
  const user = await requireRole(ANY_ROLE, "/admin");
  const firstName = user.name.split(" ")[0];
  const isManager = MANAGERS.includes(user.role);

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-4xl md:text-5xl">Hello, {firstName}</h1>
        <p className="text-[15px] text-muted">{todayFormat.format(studioToday())}</p>
      </div>

      <Suspense fallback={<TilesSkeleton count={4} />}>
        <BookingTiles />
      </Suspense>

      <Suspense fallback={<ListSkeleton />}>
        <Agenda />
      </Suspense>

      {isManager && (
        <>
          <Suspense fallback={<TilesSkeleton count={3} />}>
            <MoneyThisMonth />
          </Suspense>
          <Suspense fallback={<TilesSkeleton count={4} />}>
            <SiteSummary />
          </Suspense>
          <Suspense fallback={<ListSkeleton />}>
            <RecentActivity />
          </Suspense>
        </>
      )}
    </div>
  );
}

// ---------- Bookings (everyone) ----------

const tileOrder: BookingFilter[] = ["new", "today", "week", "claimed"];
const tileHint: Record<BookingFilter, string> = {
  new: "Waiting for a reply",
  today: "Appointments today",
  week: "Including today",
  claimed: "Client says paid",
};

async function BookingTiles() {
  await requireRole(ANY_ROLE);
  const today = studioToday();
  const db = getDb();
  const counts = await Promise.all(
    tileOrder.map((f) => db.booking.count({ where: bookingFilterWhere(f, today) })),
  );

  return (
    <section aria-label="Bookings at a glance" className={cn(tileGrid, "grid-cols-2 md:grid-cols-4")}>
      {tileOrder.map((f, i) => {
        const urgent = (f === "new" || f === "claimed") && counts[i] > 0;
        return (
          <Link
            key={f}
            href={`/admin/bookings?filter=${f}`}
            className="group flex flex-col gap-1 bg-bg p-5 transition-colors hover:bg-surface"
          >
            <span className={cn("font-display text-4xl", urgent && "text-accent-ink")}>{counts[i]}</span>
            <span className="text-[14px] group-hover:text-accent-ink">{bookingFilters[f]}</span>
            <span className="text-[13px] text-muted">{tileHint[f]}</span>
          </Link>
        );
      })}
    </section>
  );
}

async function Agenda() {
  await requireRole(ANY_ROLE);
  const today = studioToday();
  const db = getDb();
  const select = {
    id: true,
    reference: true,
    name: true,
    date: true,
    startHour: true,
    status: true,
    items: { select: { name: true }, orderBy: { id: "asc" as const } },
  };
  const [todays, upcoming] = await Promise.all([
    db.booking.findMany({
      where: bookingFilterWhere("today", today),
      orderBy: { startHour: "asc" },
      select,
    }),
    db.booking.findMany({
      where: { date: { gte: addDays(today, 1) }, status: { not: "CANCELLED" } },
      orderBy: [{ date: "asc" }, { startHour: "asc" }],
      take: UPCOMING_LIMIT,
      select,
    }),
  ]);

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <AgendaList title="TODAY" rows={todays} empty="No appointments today." />
      <AgendaList title="COMING UP" rows={upcoming} empty="Nothing booked after today yet." showDay />
    </div>
  );
}

type AgendaRow = {
  id: string;
  reference: string;
  name: string;
  date: Date;
  startHour: number;
  status: keyof typeof bookingStatusLabel;
  items: { name: string }[];
};

function AgendaList({
  title,
  rows,
  empty,
  showDay = false,
}: {
  title: string;
  rows: AgendaRow[];
  empty: string;
  showDay?: boolean;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className={sectionTitle}>{title}</h2>
      {rows.length === 0 ? (
        <p className="border-y border-line py-6 text-[15px] text-muted">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {rows.map((b) => (
            <li key={b.id}>
              <Link
                href={`/admin/bookings?view=all&q=${encodeURIComponent(b.reference)}`}
                className="flex gap-4 py-3 transition-colors hover:text-accent-ink"
              >
                <span className="w-20 shrink-0 text-[14px] text-muted">
                  {showDay && <span className="block">{dayFormat.format(b.date)}</span>}
                  {hourLabel(b.startHour)}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[15px]">
                    {b.name}
                    {b.status === "NEW" && (
                      <span className="ml-2 bg-accent px-1.5 py-0.5 align-middle text-[10px] font-semibold tracking-[0.18em] text-on-accent">
                        NEW
                      </span>
                    )}
                  </span>
                  <span className="truncate text-[13px] text-muted">
                    {b.items.map((i) => i.name).join(", ")}
                    {b.status !== "NEW" && ` · ${bookingStatusLabel[b.status]}`}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// ---------- Managers only ----------

async function MoneyThisMonth() {
  await requireRole(MANAGERS);
  const today = studioToday();
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));
  const inMonth = { date: { gte: start, lt: end } };
  const db = getDb();

  const [deposits, booked, done] = await Promise.all([
    db.booking.aggregate({
      where: { ...inMonth, depositStatus: "RECEIVED" },
      _sum: { depositKobo: true },
      _count: true,
    }),
    db.booking.aggregate({
      where: { ...inMonth, status: { in: ["CONFIRMED", "DONE"] } },
      _sum: { totalKobo: true },
      _count: true,
    }),
    db.booking.count({ where: { ...inMonth, status: "DONE" } }),
  ]);

  const tiles = [
    {
      value: formatNaira(deposits._sum.depositKobo ?? 0),
      label: "Deposits received",
      hint: `${deposits._count} booking${deposits._count === 1 ? "" : "s"}`,
    },
    {
      value: formatNaira(booked._sum.totalKobo ?? 0),
      label: "Confirmed + done value",
      hint: `${booked._count} booking${booked._count === 1 ? "" : "s"}, before extras`,
    },
    { value: String(done), label: "Appointments done", hint: "Marked Done in Bookings" },
  ];

  return (
    <section className="flex flex-col gap-3">
      <h2 className={sectionTitle}>{monthFormat.format(today).toUpperCase()} · BY APPOINTMENT DATE</h2>
      <div className={cn(tileGrid, "grid-cols-1 sm:grid-cols-3")}>
        {tiles.map((t) => (
          <div key={t.label} className="flex flex-col gap-1 bg-bg p-5">
            <span className="font-display text-3xl">{t.value}</span>
            <span className="text-[14px]">{t.label}</span>
            <span className="text-[13px] text-muted">{t.hint}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

async function SiteSummary() {
  await requireRole(MANAGERS);
  const db = getDb();
  const [services, servicesShown, prices, pricesShown, courses, coursesShown, reviews, reviewsWaiting] = await Promise.all([
    db.service.count(),
    db.service.count({ where: { visible: true } }),
    db.priceItem.count(),
    db.priceItem.count({ where: { visible: true } }),
    db.trainingCourse.count(),
    db.trainingCourse.count({ where: { visible: true } }),
    db.review.count({ where: { status: "APPROVED" } }),
    db.review.count({ where: { status: "PENDING" } }),
  ]);

  const shown = (n: number, total: number) => (n === total ? "All on the site" : `${total - n} hidden`);
  const tiles: { value: number; label: string; hint: string; href?: string }[] = [
    { value: servicesShown, label: "Services", hint: shown(servicesShown, services), href: "/admin/services" },
    { value: pricesShown, label: "Prices", hint: shown(pricesShown, prices), href: "/admin/prices" },
    { value: coursesShown, label: "Training courses", hint: shown(coursesShown, courses), href: "/admin/training" },
    {
      value: reviews,
      label: "Reviews",
      hint: reviewsWaiting ? `${reviewsWaiting} waiting for you` : "Showing on the site",
      href: "/admin/reviews",
    },
  ];

  return (
    <section className="flex flex-col gap-3">
      <h2 className={sectionTitle}>ON THE WEBSITE</h2>
      <div className={cn(tileGrid, "grid-cols-2 md:grid-cols-4")}>
        {tiles.map((t) => {
          const body = (
            <>
              <span className="font-display text-3xl">{t.value}</span>
              <span className={cn("text-[14px]", t.href && "group-hover:text-accent-ink")}>{t.label}</span>
              <span className="text-[13px] text-muted">{t.hint}</span>
            </>
          );
          return t.href ? (
            <Link
              key={t.label}
              href={t.href}
              className="group flex flex-col gap-1 bg-bg p-5 transition-colors hover:bg-surface"
            >
              {body}
            </Link>
          ) : (
            <div key={t.label} className="flex flex-col gap-1 bg-bg p-5">
              {body}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Plain-English labels for ActivityLog actions; sign-ins are left out of the list. */
const activityLabel: Record<string, string> = {
  "booking.status": "changed a booking status",
  "booking.deposit": "updated a deposit",
  "price.create": "added a price",
  "price.update": "edited a price",
  "price.delete": "deleted a price",
  "price.move": "reordered prices",
  "service.create": "added a service",
  "service.update": "edited a service",
  "service.move": "reordered services",
  "training.create": "added a course",
  "training.update": "edited a course",
  "training.delete": "deleted a course",
  "training.move": "reordered courses",
  "image.upload": "uploaded a photo",
  "image.reset": "put a default photo back",
  "image.text": "edited a photo description",
  "review.create": "added a review",
  "review.update": "edited a review",
  "review.approve": "put a review on the site",
  "review.hide": "hid a review",
  "review.delete": "deleted a review",
  "review.move": "reordered reviews",
  "hours.update": "changed opening hours",
  "settings.booking.update": "changed booking rules",
  "settings.business.update": "changed studio details",
  "settings.bank.update": "changed bank details",
  "settings.notify.update": "changed the notification email",
  "user.create": "invited a team member",
  "user.role": "changed a team member's role",
  "auth.password.change": "changed their password",
  "auth.password.reset": "reset their password",
  "script.superadmin.create": "Setup script created a super admin",
  "script.superadmin.recover": "Setup script restored a super admin",
  "auth.invite.accept": "joined the team",
  "user.link.invite": "made an invite link",
  "user.link.reset": "made a password reset link",
  "user.activate": "turned a team member on",
  "user.deactivate": "turned a team member off",
};

/** The one detail worth showing next to an action: a name or a booking reference. */
function activitySubject(details: unknown): string | null {
  if (!details || typeof details !== "object") return null;
  const d = details as Record<string, unknown>;
  if (typeof d.reference === "string") return d.reference;
  if (typeof d.name === "string") return d.name;
  return null;
}

async function RecentActivity() {
  await requireRole(MANAGERS);
  const rows = await getDb().activityLog.findMany({
    where: { NOT: { action: { startsWith: "auth.login" } } },
    orderBy: { createdAt: "desc" },
    take: ACTIVITY_LIMIT,
    select: {
      id: true,
      action: true,
      details: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });

  return (
    <section className="flex flex-col gap-3">
      <h2 className={sectionTitle}>RECENT CHANGES</h2>
      {rows.length === 0 ? (
        <p className="border-y border-line py-6 text-[15px] text-muted">No changes yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {rows.map((r) => {
            const subject = activitySubject(r.details);
            return (
              <li key={r.id} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:gap-4">
                <span className="w-32 shrink-0 text-[13px] text-muted">{whenFormat.format(r.createdAt)}</span>
                <span className="text-[15px]">
                  {/* Script entries have no user and carry their own subject. */}
                  {!r.action.startsWith("script.") && `${r.user?.name.split(" ")[0] ?? "Someone"} `}
                  {activityLabel[r.action] ?? r.action.replaceAll(".", " ")}
                  {subject && <span className="text-muted"> · {subject}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// ---------- Skeletons ----------

function TilesSkeleton({ count }: { count: number }) {
  return (
    <div className={cn("grid gap-px", count === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 md:grid-cols-4")}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-28" />
      ))}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-14" />
      <Skeleton className="h-14" />
      <Skeleton className="h-14" />
    </div>
  );
}
