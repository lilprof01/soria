import { faqs, loyalty, policies, priceCategoryLabels, type PriceCategory } from "@/content/site";
import { hourLabel, itemPriceLabel } from "@/lib/booking";
import { getSiteContent } from "@/server/content";

/**
 * Plain-text facts for AI answer engines (https://llmstxt.org). Built from site content.
 * Prerendered: every read inside getSiteContent is "use cache".
 */
export async function GET() {
  const { business, booking, priceList, services } = await getSiteContent();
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
    `## Prices (Nigerian naira, fixed and non-negotiable)`,
    ...categories.flatMap((c) => [
      ``,
      `### ${priceCategoryLabels[c]}`,
      ...prices
        .filter((p) => p.category === c)
        .map((p) => `- ${p.name}: ${itemPriceLabel(p)}${p.note ? ` (${p.note})` : ""}`),
    ]),
    ``,
    `## Booking`,
    `- Book on ${business.url}: choose services, a date and an hourly start time from ${hourLabel(booking.firstHour)} to ${hourLabel(booking.lastHour)}. The booking is sent to the studio on WhatsApp.`,
    `- A ${booking.depositPercent}% deposit locks in the appointment. Customers pay by bank transfer and send proof of payment on WhatsApp; the booking is confirmed when the studio replies.`,
    ``,
    `## Policies`,
    ...policies.items.map((p) => `- ${p.title}: ${p.body}`),
    `- Loyalty card: ${loyalty.map((l) => `${l.discount} on the ${l.visit}`).join(", ")}.`,
    ``,
    `## FAQ`,
    ...faqs.flatMap((f) => [``, `### ${f.q}`, f.a]),
    ``,
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
