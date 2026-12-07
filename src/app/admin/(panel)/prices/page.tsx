import type { Metadata } from "next";
import { AddPriceForm, PriceList } from "@/components/admin/prices-editor";
import { labelClass } from "@/components/admin/styles";
import { MANAGERS, requireRole } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Prices" };

export default async function PricesPage() {
  await requireRole(MANAGERS, "/admin/prices");
  const items = await getDb().priceItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      category: true,
      name: true,
      note: true,
      pricing: true,
      priceKobo: true,
      priceMaxKobo: true,
      showPrice: true,
      visible: true,
      bookable: true,
    },
  });

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-4xl md:text-5xl">Prices</h1>
        <p className="text-[15px] text-muted">
          The price list on the site and the services people can pick when booking. Tap a price to
          change it. Changes show on the site straight away. Past bookings keep the price they were
          booked at.
        </p>
      </div>

      <PriceList items={items} />

      <section className="flex flex-col gap-5">
        <h2 className={labelClass}>ADD A PRICE</h2>
        <AddPriceForm />
      </section>
    </div>
  );
}
