import type { BookingStatus, DepositStatus } from "@/generated/prisma/enums";

/** Bookings inbox URL state. Plain module so the server page and the client toolbar share it. */
export type InboxParams = {
  view: string;
  q: string;
  filter: string | null;
  status: BookingStatus | null;
  deposit: DepositStatus | null;
  sort: string | null;
};

export const sortLabels = {
  soonest: "Appointment: soonest first",
  latest: "Appointment: latest first",
  sent: "Newest requests first",
} as const;

export function inboxHref(p: Partial<InboxParams>) {
  const sp = new URLSearchParams();
  if (p.view) sp.set("view", p.view);
  if (p.filter) sp.set("filter", p.filter);
  if (p.status) sp.set("status", p.status);
  if (p.deposit) sp.set("deposit", p.deposit);
  if (p.sort) sp.set("sort", p.sort);
  if (p.q) sp.set("q", p.q);
  const s = sp.toString();
  return `/admin/bookings${s ? `?${s}` : ""}`;
}
