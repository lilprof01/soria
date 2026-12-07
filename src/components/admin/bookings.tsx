"use client";

import { useOptimistic, useState, useTransition } from "react";
import {
  setBookingStatus,
  setDepositStatus,
  type BookingActionResult,
} from "@/app/admin/actions/bookings";
import type { BookingStatus, DepositStatus } from "@/generated/prisma/enums";
import { bookingStatusLabel, depositStatusLabel } from "@/lib/booking-status";
import { inputClass } from "./styles";
import { FormMessage } from "./ui";

/** Status and deposit pickers for one booking. Each change saves straight away. */
export function BookingControls({
  id,
  status,
  depositStatus,
}: {
  id: string;
  status: BookingStatus;
  depositStatus: DepositStatus;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  // Show the pick at once; falls back to the server value if the save fails.
  const [shown, setShown] = useOptimistic(
    { status, depositStatus },
    (cur, patch: Partial<{ status: BookingStatus; depositStatus: DepositStatus }>) => ({
      ...cur,
      ...patch,
    }),
  );

  const save = (
    patch: Partial<{ status: BookingStatus; depositStatus: DepositStatus }>,
    run: () => Promise<BookingActionResult>,
  ) => {
    setError(undefined);
    startTransition(async () => {
      setShown(patch);
      const res = await run();
      if (res.error) setError(res.error);
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] text-muted">Booking</span>
          <select
            value={shown.status}
            disabled={pending}
            onChange={(e) => {
              const v = e.target.value as BookingStatus;
              save({ status: v }, () => setBookingStatus(id, v));
            }}
            className={inputClass}
          >
            {(Object.keys(bookingStatusLabel) as BookingStatus[]).map((s) => (
              <option key={s} value={s}>
                {bookingStatusLabel[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] text-muted">Deposit</span>
          <select
            value={shown.depositStatus}
            disabled={pending}
            onChange={(e) => {
              const v = e.target.value as DepositStatus;
              save({ depositStatus: v }, () => setDepositStatus(id, v));
            }}
            className={inputClass}
          >
            {(Object.keys(depositStatusLabel) as DepositStatus[]).map((s) => (
              <option key={s} value={s}>
                {depositStatusLabel[s]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <FormMessage error={error} />
    </div>
  );
}
