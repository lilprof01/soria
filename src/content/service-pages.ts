import type { Faq } from "./copy";
import type { PriceCategory, PriceItem, Review, SiteContent, TrainingCourse } from "./site";
import { hoursPhrase } from "@/lib/hours";
import { formatNaira } from "@/lib/utils";

/**
 * Service landing pages (/lash-extensions, /brows, …). Copy lives here (approved in
 * docs/service-pages-copy.md); prices, courses, reviews and hours come from the DB.
 * Pure: used by the pages, sitemap, llms.txt, JSON-LD and home links alike.
 */

export const servicePageSlugs = ["lash-extensions", "brows", "nails", "pedicure", "hair", "training"] as const;
export type ServicePageSlug = (typeof servicePageSlugs)[number];

type PriceMatch = Pick<PriceItem, "category" | "name">;
type PriceSection = { heading: string; match: (p: PriceMatch) => boolean };

/** Values the copy quotes. `from` is null when nothing on the page shows a price. */
type CopyArgs = { name: string; shortName: string; from: string | null; open: string; depositPercent: number };

export type ServicePageDef = {
  slug: ServicePageSlug;
  /** Link text and breadcrumb name. */
  label: string;
  /** Member Service slugs: the page exists while any of them is visible. Empty = training. */
  services: string[];
  /** Price category the booking picker opens on. */
  pickerCategory?: PriceCategory;
  title: string;
  eyebrow: string;
  h1: string;
  intro: string;
  priceSections: PriceSection[];
  /** Which of the page's prices "{from}" quotes (default: all of them). */
  fromMatch?: (p: PriceMatch) => boolean;
  description: (a: CopyArgs) => string;
  faqs: (a: CopyArgs) => Faq[];
};

const named = (p: PriceMatch, ...words: string[]) => words.some((w) => p.name.toLowerCase().includes(w));
const isPedicure = (p: PriceMatch) => p.category === "nails" && named(p, "pedicure");
const fromPart = (from: string | null) => (from ? `, from ${from}` : "");
const startsFrom = (lead: string, from: string | null) => (from ? `${lead} start from ${from}. ` : "");
const howToBook = (what: string, depositPercent: number): Faq => ({
  q: "How do I book?",
  a: `Pick your ${what} on this page, choose a date and time, pay a ${depositPercent}% deposit and send proof of payment on WhatsApp.`,
});
const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const servicePages: ServicePageDef[] = [
  {
    slug: "lash-extensions",
    label: "Lash extensions",
    services: ["lash-extensions", "strip-lashes"],
    pickerCategory: "lashes",
    title: "Lash Extensions in Sango Ota",
    eyebrow: "Lashes",
    h1: "Lash extensions in Sango Ota.",
    intro:
      "Custom-mapped sets designed around your eye shape, from a soft natural flutter to full, dramatic volume. Choose classic, hybrid, volume or wet, or ask for a customized set. Strip lashes are available for events and shoots.",
    priceSections: [
      { heading: "Lash sets", match: (p) => p.category === "lashes" },
      { heading: "Lash add-ons", match: (p) => p.category === "extras" && named(p, "lash", "wispy") },
    ],
    // "Lash sets … start from": wispy add-ons would undercut every set.
    fromMatch: (p) => p.category === "lashes" && /\bset$/i.test(p.name.trim()),
    description: ({ from, open }) =>
      `Classic, hybrid, volume and wet lash extensions in Sango Ota, Ogun State${fromPart(from)}. Custom-mapped sets, refills every 2-3 weeks, ${open}.`,
    faqs: ({ name, from, depositPercent }) => [
      {
        q: "How much are lash extensions in Sango Ota?",
        a: `${startsFrom(`Lash sets at ${name}`, from)}Every price is on this page, and prices are fixed.`,
      },
      {
        q: "Which lash set should I choose?",
        a: "Classic gives a natural look, hybrid adds fullness, volume is the fullest and most dramatic, and wet gives a glossy, spiky finish. Not sure? Ask on WhatsApp and we will help you pick.",
      },
      { q: "How often do I need a refill?", a: "Every 2-3 weeks keeps your set looking full." },
      {
        q: "What if my lashes fall off early?",
        a: "If you notice excessive fall-off within 3 days, we fix it free of charge.",
      },
      howToBook("set", depositPercent),
    ],
  },
  {
    slug: "brows",
    label: "Brows",
    services: ["brow-artistry", "semi-permanent-brows"],
    pickerCategory: "brows",
    title: "Brows in Sango Ota: Ombré, Microblading & Lamination",
    eyebrow: "Brows",
    h1: "Brows in Sango Ota.",
    intro:
      "Brows mapped to balance your features. Tint and lamination for a clean, defined finish, or semi-permanent ombré, microblading and combination brows that last. Every semi-permanent procedure starts with a consultation on suitability and aftercare.",
    priceSections: [{ heading: "Brows", match: (p) => p.category === "brows" }],
    description: ({ from, open }) =>
      `Ombré brows, microblading, combination brows and brow tint & lamination in Sango Ota, Ogun State${fromPart(from)}. ${capitalise(open)}.`,
    faqs: ({ name, from, depositPercent }) => [
      {
        q: "How much are ombré brows or microblading in Sango Ota?",
        a: `${startsFrom(`Brow services at ${name}`, from)}Every price is on this page, and prices are fixed.`,
      },
      {
        q: "What is the difference between ombré brows and microblading?",
        a: "Microblading draws fine hair-like strokes; ombré brows give a soft, powdered fill. Combination brows use both.",
      },
      {
        q: "Is semi-permanent brows right for me?",
        a: "Every procedure starts with a consultation on suitability and aftercare, so we will tell you honestly before we begin.",
      },
      howToBook("service", depositPercent),
    ],
  },
  {
    slug: "nails",
    label: "Nails",
    services: ["nails"],
    pickerCategory: "nails",
    title: "Nails in Sango Ota: Acrylic, Gel & Manicure",
    eyebrow: "Nails",
    h1: "Nails in Sango Ota.",
    intro: "Clean, long-wearing acrylic and gel nails and manicures, with detail work that stays crisp for weeks.",
    priceSections: [{ heading: "Nails", match: (p) => p.category === "nails" && !isPedicure(p) }],
    description: ({ from, open }) =>
      `Acrylic nails, gel nails and manicures in Sango Ota, Ogun State${fromPart(from)}. Clean, long-wearing nails. ${capitalise(open)}.`,
    faqs: ({ name, from, depositPercent }) => [
      {
        q: "How much are acrylic nails in Sango Ota?",
        a: `${startsFrom(`Nail services at ${name}`, from)}Every price is on this page, and prices are fixed.`,
      },
      {
        q: "Can I book nails with lashes or brows on the same visit?",
        a: "Yes. Add more than one service in the booking form and we plan the visit around them.",
      },
      howToBook("service", depositPercent),
    ],
  },
  {
    slug: "pedicure",
    label: "Pedicure",
    services: ["pedicure"],
    pickerCategory: "nails",
    title: "Pedicure in Sango Ota for Women & Men",
    eyebrow: "Pedicure",
    h1: "Pedicure in Sango Ota.",
    intro: "A proper reset for tired feet: soak, scrub, shape and polish, finished with care. For women and men.",
    priceSections: [{ heading: "Pedicure", match: isPedicure }],
    description: ({ from, open }) =>
      `Pedicures for women and men in Sango Ota, Ogun State${fromPart(from)}. Soak, scrub, shape and polish. ${capitalise(open)}.`,
    faqs: ({ name, from, depositPercent }) => [
      {
        q: "How much is a pedicure in Sango Ota?",
        a: `${startsFrom(`Pedicures at ${name}`, from)}Every price is on this page, and prices are fixed.`,
      },
      { q: "Do you do pedicures for men?", a: "Yes, men's pedicure is on the price list." },
      howToBook("service", depositPercent),
    ],
  },
  {
    slug: "hair",
    label: "Hair",
    services: ["hair"],
    pickerCategory: "hair",
    title: "Hair in Sango Ota: Wig Installation, Revamp & Braids",
    eyebrow: "Hair",
    h1: "Hair in Sango Ota.",
    intro: "Wig installs, revamps and braids, finished neatly so your hair matches the rest of the look.",
    priceSections: [{ heading: "Hair", match: (p) => p.category === "hair" }],
    description: ({ from, open }) =>
      `Wig installation, revamp and styling, and braids in Sango Ota, Ogun State${fromPart(from)}. ${capitalise(open)}.`,
    faqs: ({ name, from, depositPercent }) => [
      {
        q: "How much is wig installation in Sango Ota?",
        a: `${startsFrom(`Hair services at ${name}`, from)}Every price is on this page, and prices are fixed.`,
      },
      howToBook("service", depositPercent),
    ],
  },
  {
    slug: "training",
    label: "Training",
    services: [],
    title: "Beauty Training in Sango Ota",
    eyebrow: "Training",
    h1: "Beauty training in Sango Ota.",
    intro:
      "Learn the craft hands-on at the studio. Each course lists what is included, how long it runs and when the next class starts.",
    priceSections: [],
    description: ({ name, from }) =>
      `Beauty training courses at ${name}, Sango Ota, Ogun State. ${
        from ? `Hands-on classes, fees from ${from}, next intake dates on this page.` : "Hands-on classes, with fees and next intake dates on this page."
      }`,
    faqs: ({ shortName, from }) => [
      {
        q: `How much is beauty training at ${shortName}?`,
        a: `${from ? `Courses start from ${from}. ` : ""}Each course's fee is listed on this page.`,
      },
      {
        q: "When is the next class?",
        a: "Each course shows its next intake date. Message us on WhatsApp to reserve a place.",
      },
      {
        q: "Where does training happen?",
        a: "At the studio: beside Fatgbems Filling Station, Ijoko Road, Sango Ota.",
      },
    ],
  },
];

export const servicePagePath = (slug: ServicePageSlug) => `/${slug}` as const;

export function servicePageDef(slug: ServicePageSlug): ServicePageDef {
  return servicePages.find((p) => p.slug === slug)!;
}

type VisibilityInput = {
  services: Pick<SiteContent["services"][number], "slug" | "visible">[];
  trainingCourses: Pick<TrainingCourse, "visible">[];
};

/** A grouped page stays while any member service is visible; training while any course is. */
export function isPageVisible(def: ServicePageDef, { services, trainingCourses }: VisibilityInput) {
  if (def.services.length === 0) return trainingCourses.some((c) => c.visible);
  return services.some((s) => s.visible && def.services.includes(s.slug));
}

/** Plain link data (no functions), safe to pass to client components. */
export type ServicePageLink = {
  slug: ServicePageSlug;
  label: string;
  href: string;
  pickerCategory?: PriceCategory;
  services: string[];
};

export function visibleServicePages(content: VisibilityInput): ServicePageLink[] {
  return servicePages
    .filter((def) => isPageVisible(def, content))
    .map(({ slug, label, pickerCategory, services }) => ({
      slug,
      label,
      href: servicePagePath(slug),
      pickerCategory,
      services,
    }));
}

/** The page a home service row links to (new services added in the back office have none). */
export function pageForService(pages: ServicePageLink[], serviceSlug: string) {
  return pages.find((p) => p.services.includes(serviceSlug));
}

/** Pages for a home price tab: lashes, brows, hair one each; nails has nails + pedicure. */
export function pagesForPriceCategory<T extends Pick<ServicePageDef, "pickerCategory">>(
  pages: T[],
  category: PriceCategory,
) {
  return pages.filter((p) => p.pickerCategory === category);
}

/** "open 8am to 8pm daily" (or the per-day summary when days differ). */
export function openPhrase(openingHours: SiteContent["openingHours"]) {
  const hours = hoursPhrase(openingHours);
  return hours.daily ? `open ${hours.range} daily` : `open ${hours.text}`;
}

export type ServicePageView = {
  def: ServicePageDef;
  path: string;
  description: string;
  faqs: Faq[];
  sections: { heading: string; items: PriceItem[] }[];
  courses: TrainingCourse[];
  reviews: Review[];
};

type ViewInput = Pick<
  SiteContent,
  "business" | "booking" | "openingHours" | "services" | "priceList" | "trainingCourses" | "reviews"
>;

/** Everything one page shows, or null when the page is hidden (404). */
export function servicePageView(slug: ServicePageSlug, content: ViewInput): ServicePageView | null {
  const def = servicePageDef(slug);
  if (!isPageVisible(def, content)) return null;

  const visiblePrices = content.priceList.filter((p) => p.visible).sort((a, b) => a.sortOrder - b.sortOrder);
  const sections = def.priceSections
    .map((s) => ({ heading: s.heading, items: visiblePrices.filter(s.match) }))
    .filter((s) => s.items.length > 0);
  const courses = def.services.length
    ? []
    : content.trainingCourses.filter((c) => c.visible).sort((a, b) => a.sortOrder - b.sortOrder);

  const priced = def.services.length
    ? sections.flatMap((s) => s.items).filter((p) => p.showPrice && p.priceKobo > 0)
    : [];
  const quoted = def.fromMatch ? priced.filter(def.fromMatch) : priced;
  const fromKobo = def.services.length
    ? (quoted.length ? quoted : priced).map((p) => p.priceKobo)
    : courses.filter((c) => c.feeKobo > 0).map((c) => c.feeKobo);
  const from = fromKobo.length ? formatNaira(Math.min(...fromKobo)) : null;

  const args: CopyArgs = {
    name: content.business.name,
    shortName: content.business.shortName,
    from,
    open: openPhrase(content.openingHours),
    depositPercent: content.booking.depositPercent,
  };

  return {
    def,
    path: servicePagePath(slug),
    description: def.description(args),
    faqs: def.faqs(args),
    sections,
    courses,
    reviews: reviewsForPage(def, content),
  };
}

/** Reviews left for the page's services (matched by service name); all reviews if none match. */
export function reviewsForPage(def: ServicePageDef, { services, reviews }: Pick<ViewInput, "services" | "reviews">) {
  const visible = reviews.filter((r) => r.visible);
  const names = services
    .filter((s) => def.services.includes(s.slug))
    .map((s) => s.name.trim().toLowerCase());
  const matched = visible.filter((r) => names.includes(r.service.trim().toLowerCase()));
  return matched.length > 0 ? matched : visible;
}
