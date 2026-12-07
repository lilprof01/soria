import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/admin/styles";
import { ANY_ROLE, requireRole } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminHome() {
  const user = await requireRole(ANY_ROLE, "/admin");
  const firstName = user.name.split(" ")[0];
  const newCount = await getDb().booking.count({ where: { status: "NEW" } });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-4xl md:text-5xl">Hello, {firstName}</h1>
        <p className="max-w-prose text-[15px] text-muted">
          {newCount === 0
            ? "No new booking requests."
            : `${newCount} new booking request${newCount === 1 ? "" : "s"} waiting.`}
          {user.role !== "STAFF" &&
            " Prices, services and photos will be managed from here soon."}
        </p>
      </div>
      <Link href="/admin/bookings" className={`${buttonClass.primary} self-start`}>
        OPEN BOOKINGS
      </Link>
    </div>
  );
}
