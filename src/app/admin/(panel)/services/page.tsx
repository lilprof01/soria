import type { Metadata } from "next";
import { AddServiceForm, ServiceList } from "@/components/admin/services-editor";
import { labelClass } from "@/components/admin/styles";
import { MANAGERS, requireRole } from "@/server/auth/session";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  await requireRole(MANAGERS, "/admin/services");
  const services = await getDb().service.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      slug: true,
      category: true,
      name: true,
      tagline: true,
      description: true,
      priceFromKobo: true,
      showPrice: true,
      durationMins: true,
      visible: true,
    },
  });

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-4xl md:text-5xl">Services</h1>
        <p className="text-[15px] text-muted">
          The service cards near the top of the site. Tap one to change it, or untick “Show on the
          site” to hide it. The exact prices people book are on the Prices page.
        </p>
      </div>

      <ServiceList services={services} />

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 className={labelClass}>ADD A SERVICE</h2>
          <p className="text-[14px] text-muted">
            A new service shows the main studio photo until you upload its own on the Photos page.
          </p>
        </div>
        <AddServiceForm />
      </section>
    </div>
  );
}
