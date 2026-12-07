/**
 * Seeds the database from src/content/site.ts (the same content the live site shows).
 * Create-only: existing rows are never overwritten, so re-running it after she has
 * edited content in the back office is safe. Run: `pnpm db:seed`.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { booking, business, gallery, payment, priceList, reviews, services, trainingCourses } from "../src/content/site";

try {
  process.loadEnvFile(".env.local");
} catch {}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

function minutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

async function main() {
  await prisma.businessSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: business.name,
      shortName: business.shortName,
      tagline: business.tagline,
      description: business.description,
      owner: business.owner,
      ownerAlias: business.ownerAlias,
      phoneDisplay: business.phoneDisplay,
      phoneE164: business.phoneE164,
      whatsapp: business.whatsapp,
      email: business.email,
      instagram: business.instagram,
      instagramHandle: business.instagramHandle,
      tiktok: business.tiktok,
      tiktokHandle: business.tiktokHandle,
      tiktokLikes: business.tiktokLikes,
      addressLines: business.addressLines,
      mapQuery: business.mapQuery,
      lat: business.geo.lat,
      lng: business.geo.lng,
      mapUrl: business.mapUrl,
      areaServed: business.areaServed,
      bankName: payment.bankName,
      accountNumber: payment.accountNumber,
      accountName: payment.accountName,
      depositPercent: booking.depositPercent,
      // Not read any more (start times come from OpeningHours); kept until the columns are dropped.
      firstHour: 8,
      lastHour: 19,
      daysAhead: booking.daysAhead,
    },
  });

  // Open every day, same hours (site.ts business.opens / closes).
  for (let weekday = 0; weekday < 7; weekday += 1) {
    await prisma.openingHours.upsert({
      where: { weekday },
      update: {},
      create: { weekday, opensMin: minutes(business.opens), closesMin: minutes(business.closes) },
    });
  }

  // Service images are ImageSlot keys `service:<slug>`, not a column.
  for (const s of services) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        slug: s.slug,
        category: s.category,
        name: s.name,
        tagline: s.tagline,
        description: s.description,
        priceFromKobo: s.priceFromKobo,
        showPrice: s.showPrice,
        durationMins: s.durationMins,
        visible: s.visible,
        sortOrder: s.sortOrder,
      },
    });
  }

  for (const p of priceList) {
    await prisma.priceItem.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        category: p.category,
        name: p.name,
        note: p.note ?? null,
        pricing: p.pricing,
        priceKobo: p.priceKobo,
        priceMaxKobo: p.priceMaxKobo ?? null,
        showPrice: p.showPrice,
        visible: p.visible,
        bookable: p.category !== "retail",
        sortOrder: p.sortOrder,
      },
    });
  }

  for (const t of trainingCourses) {
    await prisma.trainingCourse.upsert({ where: { id: t.id }, update: {}, create: t });
  }

  for (const [i, r] of reviews.entries()) {
    await prisma.review.upsert({
      where: { id: r.id },
      update: {},
      create: {
        id: r.id,
        source: "ADMIN",
        status: r.visible ? "APPROVED" : "REJECTED",
        author: r.author,
        service: r.service,
        body: r.body,
        rating: r.rating,
        sortOrder: i + 1,
      },
    });
  }

  // Gallery captions. No asset and no alt = bundled default photo + alt (src/content/images.ts).
  for (const [i, g] of gallery.entries()) {
    const key = `gallery-${i + 1}`;
    await prisma.imageSlot.upsert({ where: { key }, update: {}, create: { key, label: g.label } });
  }

  const counts = {
    services: await prisma.service.count(),
    priceItems: await prisma.priceItem.count(),
    trainingCourses: await prisma.trainingCourse.count(),
    reviews: await prisma.review.count(),
    imageSlots: await prisma.imageSlot.count(),
    openingHours: await prisma.openingHours.count(),
  };
  console.log("Seeded:", counts);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
