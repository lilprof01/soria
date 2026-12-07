import type { SiteContent } from "@/content/site";
import { hourLabel, itemPriceLabel, weekSlotRange } from "@/lib/booking";
import { hoursPhrase } from "@/lib/hours";
import { formatNaira } from "@/lib/utils";

/**
 * Site text that quotes back-office values (hours, deposit, bank, prices, owner).
 * Pure builders: with the seeded data each returns the exact text the site had when it
 * was hardcoded, and it follows her edits from then on.
 */

type CopyInput = Pick<SiteContent, "business" | "payment" | "booking" | "priceList" | "openingHours">;

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const article = (s: string) => (/^[aeiou]/i.test(s) ? "an" : "a");
const withArticle = (s: string) => `${article(s)} ${lowerFirst(s)}`;

/** "a, b and c" */
function listJoin(parts: string[]) {
  return parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}

/** Lowest shown "from" price of the visible service cards, e.g. "₦7,000"; null if none. */
type ServicePrice = Pick<SiteContent["services"][number], "visible" | "showPrice" | "priceFromKobo">;

export function lowestServicePrice(services: ServicePrice[]) {
  const prices = services.filter((s) => s.visible && s.showPrice && s.priceFromKobo > 0).map((s) => s.priceFromKobo);
  return prices.length ? formatNaira(Math.min(...prices)) : null;
}

/** Layout <meta name="description">. */
export function metaDescription(services: ServicePrice[], openingHours: SiteContent["openingHours"]) {
  const from = lowestServicePrice(services);
  return [
    "Lash extensions, brows, semi-permanent brows, nails, hair and pedicure in Sango Ota, Ogun State.",
    `${from ? `Fixed prices from ${from}, open` : "Open"} ${hoursPhrase(openingHours).text}.`,
    "Book online in minutes.",
  ].join(" ");
}

/** Hero line ending: "by appointment seven days a week." only while she opens every day. */
export function appointmentPhrase(openingHours: SiteContent["openingHours"]) {
  return hoursPhrase(openingHours).daily ? "by appointment seven days a week." : "by appointment.";
}

export function storyParagraphs(business: SiteContent["business"]) {
  return [
    `${business.name} is the work of ${business.owner}, known to her clients simply as ${business.ownerAlias}. What started with lashes has grown into a one-stop studio for the details that make you feel put together.`,
    "Every appointment starts with a conversation about the look you want, then gets the time and precision it deserves. No rushing, no copy-paste sets, just beauty that suits you.",
  ];
}

export function policyItems(depositPercent: number) {
  const share = depositPercent === 50 ? "half" : `${depositPercent}%`;
  return [
    { title: `${depositPercent}% deposit`, body: `Pay ${share} upfront to lock in your appointment.` },
    { title: "Fixed prices", body: "Our prices are non-negotiable." },
    { title: "Refill in 2-3 weeks", body: "Recommended to keep lashes full." },
    { title: "Lash fall-off cover", body: "Excessive fall-off within 3 days? We fix it free." },
  ];
}

/** "Lash extensions at X start at ₦14,000 for a classic set. A hybrid set is ₦17,000, …" from lash items named "… set". */
function lashPricesAnswer(name: string, priceList: SiteContent["priceList"]) {
  const sets = priceList
    .filter((p) => p.category === "lashes" && p.visible && p.showPrice && /\bset$/i.test(p.name.trim()))
    .sort((a, b) => a.priceKobo - b.priceKobo || a.sortOrder - b.sortOrder);
  if (sets.length === 0) return null;
  const [first, ...rest] = sets;
  let answer = `Lash extensions at ${name} start at ${formatNaira(first.priceKobo)} for ${withArticle(first.name)}.`;
  if (rest.length) {
    const parts = rest.map((p, i) => `${withArticle(p.name)}${i === 0 ? " is" : ""} ${itemPriceLabel(p)}`);
    parts[0] = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    answer += ` ${listJoin(parts)}.`;
  }
  return answer;
}

export function faqList({ business, payment, booking, priceList, openingHours }: CopyInput) {
  const hours = hoursPhrase(openingHours);
  const slots = weekSlotRange(booking.week);
  const lashes = lashPricesAnswer(business.name, priceList);

  const faqs: { q: string; a: string }[] = [
    {
      q: "How do I book an appointment?",
      a: `Pick your services on the site, choose a date and an hourly time${slots ? ` between ${hourLabel(slots.first)} and ${hourLabel(slots.last)}` : ""}, then tap Book now. Your request opens in WhatsApp with every detail filled in. Pay the ${booking.depositPercent}% deposit and send proof of payment on WhatsApp, and your slot is confirmed once the studio replies.`,
    },
    {
      q: "Do I need to pay a deposit?",
      a: `Yes. A deposit of ${booking.depositPercent}% of your service price locks in your appointment. Pay it to ${payment.bankName}, account ${payment.accountNumber}, then send proof of payment to the studio on WhatsApp. Our prices are fixed and non-negotiable.`,
    },
    {
      q: "Where is Soria Beauty Studio?",
      a: "Soria Beauty Studio is at Fatgbems Filling Station, Ijoko Road, Sango Ota, Ogun State: the first filling station after the Sango under-bridge, Jamodam. We serve clients from Sango Ota, Ota, Ijoko, Agbado and Ifo.",
    },
    {
      q: "What are your opening hours?",
      a: hours.daily
        ? `We are open every day, Monday to Sunday, from ${hours.range}. All visits are by appointment.`
        : `We are open ${hours.text}. All visits are by appointment.`,
    },
    ...(lashes ? [{ q: `How much are lash extensions in Sango Ota at ${business.shortName}?`, a: lashes }] : []),
    {
      q: "How long do lash extensions last?",
      a: "With good aftercare, a set looks its best for 2-3 weeks, so we recommend a refill in that window. If you notice excessive fall-off within 3 days, we fix it for free.",
    },
    {
      q: "How should I prepare for my lash appointment?",
      a: "Come with clean, makeup-free eyes and skip caffeine if you can, since you'll be lying still with your eyes closed.",
    },
    {
      q: "Is semi-permanent brow work safe for me?",
      a: "Every semi-permanent procedure starts with a consultation on suitability, health history and aftercare before anything is booked.",
    },
    {
      q: "Do you have a loyalty programme?",
      a: "Yes. Your loyalty card earns 10% off your 3rd visit, 20% off your 6th, 30% off your 8th and 50% off your 10th.",
    },
    {
      q: "Can I reschedule?",
      a: "Yes. Message the studio as early as possible, ideally 24 hours before, and we'll find you a new time.",
    },
  ];
  return faqs;
}

export type Faq = ReturnType<typeof faqList>[number];
