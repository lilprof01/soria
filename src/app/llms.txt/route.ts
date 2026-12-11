import { faqList, policyItems } from "@/content/copy";
import { servicePageView, visibleServicePages } from "@/content/service-pages";
import { loyalty, priceCategoryLabels, type PriceCategory } from "@/content/site";
import { hourLabel, itemPriceLabel, weekSlotRange } from "@/lib/booking";
import { formatNaira } from "@/lib/utils";
import { getReviewQuotes, getSiteContent } from "@/server/content";

/**
 * Plain-text facts for AI answer engines (https://llmstxt.org). Built from site content.
 * Prerendered: every read inside getSiteContent is "use cache".
 */
export async function GET() {
  const [content, quotes] = await Promise.all([getSiteContent(), getReviewQuotes()]);
  const { business, booking, priceList, services, trainingCourses } = content;
  const courses = trainingCourses.filter((t) => t.visible).sort((a, b) => a.sortOrder - b.sortOrder);
  const slots = weekSlotRange(booking.week);
  const pages = visibleServicePages(content);
  const prices = priceList.filter((p) => p.visible).sort((a, b) => a.sortOrder - b.sortOrder);
  const categories = (Object.keys(priceCategoryLabels) as PriceCategory[]).filter((c) =>
    prices.some((p) => p.category === c),
  );

  const lines = [
    `# ${business.name}`,
    ``,
    `> ${business.description} Owner and lead artist: ${business.owner} (known as ${business.ownerAlias}). Tagline: ${business.tagline}.`,
    ``,
    `## Location and contact`,
    `- Address: ${business.addressLines.join(", ")}`,
    `- Map: ${business.mapUrl} (GPS ${business.geo.lat}, ${business.geo.lng})`,
    `- Areas served: ${business.areaServed.join(", ")}`,
    `- Hours: ${business.hours.map((h) => `${h.days}, ${h.hours}`).join("; ")}. All visits by appointment.`,
    `- Phone and WhatsApp: ${business.phoneDisplay} (${business.phoneE164})`,
    ...(business.email ? [`- Email: ${business.email}`] : []),
    `- Instagram: ${business.instagram}`,
    `- TikTok: ${business.tiktok}`,
    `- Website: ${business.url}`,
    ``,
    `## Services`,
    ...services
      .filter((s) => s.visible)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((s) => `- ${s.name} (${s.tagline}): ${s.description}`),
    ``,
    ...(pages.length > 0
      ? [
          `## Service pages`,
          ...pages.map((p) => `- [${p.label}](${business.url}${p.href}): ${servicePageView(p.slug, content)?.description ?? ""}`),
          ``,
        ]
      : []),
    `## Prices (Nigerian naira, fixed and non-negotiable)`,
    ...categories.flatMap((c) => [
      ``,
      `### ${priceCategoryLabels[c]}`,
      ...prices
        .filter((p) => p.category === c)
        .map((p) => `- ${p.name}: ${itemPriceLabel(p)}${p.note ? ` (${p.note})` : ""}`),
    ]),
    ``,
    ...(courses.length > 0
      ? [
          `## Beauty training`,
          ...courses.flatMap((t) => [
            ``,
            `### ${t.name}`,
            `- Duration: ${t.duration}`,
            `- Fee: ${formatNaira(t.feeKobo)}`,
            `- Next intake: ${t.nextIntake}`,
            ...(t.includes.length > 0 ? [`- Includes: ${t.includes.join(", ")}`] : []),
          ]),
          ``,
        ]
      : []),
    `## Booking`,
    `- Book on ${business.url}: choose services, a date and an hourly start time${slots ? ` from ${hourLabel(slots.first)} to ${hourLabel(slots.last)}` : ""}. The booking is sent to the studio on WhatsApp.`,
    `- A ${booking.depositPercent}% deposit locks in the appointment. Customers pay by bank transfer and send proof of payment on WhatsApp; the booking is confirmed when the studio replies.`,
    ``,
    `## Policies`,
    ...policyItems(booking.depositPercent).map((p) => `- ${p.title}: ${p.body}`),
    `- Loyalty card: ${loyalty.map((l) => `${l.discount} on the ${l.visit}`).join(", ")}.`,
    ``,
    ...(quotes.length > 0
      ? [
          `## What clients say`,
          ...quotes.map(
            (q) =>
              `- "${q.body.replace(/\s+/g, " ").trim()}" (${q.author}${q.service ? `, ${q.service}` : ""}${q.rating > 0 ? `, ${q.rating} of 5 stars` : ""})`,
          ),
          ``,
        ]
      : []),
    `## FAQ`,
    ...faqList(content).flatMap((f) => [``, `### ${f.q}`, f.a]),
    ``,
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
