import type { Metadata } from "next";
import { ANY_ROLE, requireRole } from "@/server/auth/session";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminHome() {
  const user = await requireRole(ANY_ROLE, "/admin");
  const firstName = user.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-3">
      <h1 className="font-display text-4xl md:text-5xl">Hello, {firstName}</h1>
      <p className="max-w-prose text-[15px] text-muted">
        {user.role === "STAFF"
          ? "Booking requests will appear here soon."
          : "Bookings, prices, services and photos will be managed from here soon. For now you can add your team and manage your account."}
      </p>
    </div>
  );
}
