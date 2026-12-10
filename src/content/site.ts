import { defaultImage, type ImageDefault, type ImageKey } from "./images";

export type ServiceCategory = "lashes" | "brows" | "nails" | "hair" | "pedicure";

export type Service = {
  id: string;
  slug: string;
  category: ServiceCategory;
  name: string;
  tagline: string;
  description: string;
  priceFromKobo: number;
  showPrice: boolean;
  durationMins: number;
  image: string;
  /** Set when `image` is her upload: the bundled photo to show if it fails to load. */
  imageFallback?: string;
  visible: boolean;
  sortOrder: number;
};

export type PriceCategory = "lashes" | "brows" | "extras" | "nails" | "hair" | "retail";

export type Pricing = "fixed" | "from" | "range";

export type PriceItem = {
  id: string;
  category: PriceCategory;
  name: string;
  note?: string;
  pricing: Pricing;
  priceKobo: number;
  priceMaxKobo?: number;
  showPrice: boolean;
  visible: boolean;
  /** Can be picked in the booking dialog. Retail items are not bookable. */
  bookable: boolean;
  sortOrder: number;
};

export type TrainingCourse = {
  id: string;
  name: string;
  duration: string;
  feeKobo: number;
  nextIntake: string;
  includes: string[];
  visible: boolean;
  sortOrder: number;
};

export type Review = {
  id: string;
  author: string;
  service: string;
  /** Can be empty for an image review (e.g. a screenshot of a client's message). */
  body: string;
  /** 1-5; 0 = no stars shown (image reviews only). */
  rating: number;
  visible: boolean;
  /** Her uploaded screenshot or photo, already a Cloudinary delivery URL. */
  image?: { src: string; width: number; height: number };
};

export type GalleryImage = {
  id: string;
  src: string;
  alt: string;
  label: string;
  /** Set when `src` is her upload: the bundled photo to show if it fails to load. */
  fallback?: string;
};

export type OpeningHours = { days: string; hours: string };

/** One row per weekday, 0 = Sunday .. 6 = Saturday. Minutes after midnight (480 = 8:00am). */
export type DayHours = { weekday: number; opensMin: number; closesMin: number; closed: boolean };

export const business = {
  name: "Soria Beauty Studio",
  /** Canonical origin. soria.com.ng 308-redirects here. */
  url: "https://www.soria.com.ng",
  shortName: "Soria",
  owner: "Ibuoye Omoseeke Omowunmi",
  ownerAlias: "Soria",
  description:
    "Soria Beauty Studio is a one-stop beauty studio in Sango Ota for lash extensions, brows, semi-permanent brows, nails, hair and pedicure, plus hands-on beauty training.",
  phoneDisplay: "0810 759 7790",
  phoneE164: "+2348107597790",
  whatsapp: "2348107597790",
  /** null hides the email everywhere until she has a real address. */
  email: "ibuoyeomoseekeomowunmi@gmail.com" as string | null,
  instagram: "https://www.instagram.com/sorialash_and_browslounge/",
  instagramHandle: "@sorialash_and_browslounge",
  tiktok: "https://www.tiktok.com/@lashtechinsangoota_soria",
  tiktokHandle: "@lashtechinsangoota_soria",
  addressLines: [
    "Fatgbems Filling Station, Ijoko Road",
    "Sango Ota, Ogun State",
    "First filling station after Sango under-bridge, Jamodam",
  ],
  mapQuery: "Fatgbems Filling Station, Ijoko Road, Sango Ota, Ogun State",
  /** Exact studio pin from her Google Maps share link. */
  geo: { lat: 6.712652, lng: 3.246299 },
  mapUrl: "https://maps.app.goo.gl/HEEGUxsFKVaZvPUW6",
  hours: [{ days: "Monday to Sunday", hours: "8:00am to 8:00pm" }] satisfies OpeningHours[],
  tiktokLikes: "64K+",
  tagline: "Look good · Feel good · Be you",
  /** Opening time and closing time, 24h, every day. */
  opens: "08:00",
  closes: "20:00",
  areaServed: ["Sango Ota", "Ota", "Ijoko", "Agbado", "Ifo", "Ogun State"],
  /** Her Google Business Profile link, set in the back office once the profile exists. */
  googleBusinessUrl: null as string | null,
};

/** Where the 50% booking deposit is paid until online payment is added. */
export const payment = {
  bankName: "TAJ Bank",
  accountNumber: "0008076521",
  accountName: "OMOSEEKE OMOWUNMI IBUOYE",
};

/**
 * Booking engine settings. Start times are on the hour only and come from the weekly
 * opening hours: from opening time to one hour before closing (8am to 7pm for 8am to 8pm).
 */
export const booking = {
  /** Calendar days shown in the date picker, closed days left out. */
  daysAhead: 30,
  timeZone: "Africa/Lagos",
  depositPercent: 50,
};

export type Business = typeof business;
export type Payment = typeof payment;
export type BookingRules = typeof booking;
/** Rules plus the weekly hours the start times come from (built in src/server/content). */
export type BookingSettings = BookingRules & { week: DayHours[] };

/** Everything the public pages read that the back office can edit. Built by src/server/content. */
export type SiteContent = {
  business: Business;
  openingHours: DayHours[];
  payment: Payment;
  booking: BookingSettings;
  services: Service[];
  priceList: PriceItem[];
  trainingCourses: TrainingCourse[];
  reviews: Review[];
  gallery: GalleryImage[];
  images: Record<ImageKey, ImageDefault>;
};

export const categoryLabels: Record<ServiceCategory, string> = {
  lashes: "Lashes",
  brows: "Brows",
  nails: "Nails",
  hair: "Hair",
  pedicure: "Pedicure",
};

export const services: Service[] = [
  {
    id: "svc-lash-extensions",
    slug: "lash-extensions",
    category: "lashes",
    name: "Lash extensions",
    tagline: "Classic · Hybrid · Volume · Wet",
    description:
      "Custom-mapped sets designed around your eye shape, from a soft natural flutter to full, dramatic volume.",
    priceFromKobo: 1_400_000,
    showPrice: true,
    durationMins: 120,
    image: defaultImage("service:lash-extensions").src,
    visible: true,
    sortOrder: 1,
  },
  {
    id: "svc-brow-artistry",
    slug: "brow-artistry",
    category: "brows",
    name: "Brow artistry",
    tagline: "Tint · Lamination",
    description:
      "Brows mapped to balance your features, then tinted and laminated for a clean, defined finish.",
    priceFromKobo: 1_800_000,
    showPrice: true,
    durationMins: 45,
    image: defaultImage("service:brow-artistry").src,
    visible: true,
    sortOrder: 2,
  },
  {
    id: "svc-semi-permanent-brows",
    slug: "semi-permanent-brows",
    category: "brows",
    name: "Semi-permanent brows",
    tagline: "Ombré · Microblading · Combination",
    description:
      "Long-lasting, natural-looking brows. Every procedure starts with a consultation on suitability and aftercare.",
    priceFromKobo: 3_500_000,
    showPrice: true,
    durationMins: 150,
    image: defaultImage("service:semi-permanent-brows").src,
    visible: true,
    sortOrder: 3,
  },
  {
    id: "svc-strip-lashes",
    slug: "strip-lashes",
    category: "lashes",
    name: "Strip lashes",
    tagline: "Everyday · Occasion · Bridal",
    description:
      "Quick, flawless strip lash application for an event, a shoot or simply a good day.",
    priceFromKobo: 0,
    showPrice: false,
    durationMins: 20,
    image: defaultImage("service:strip-lashes").src,
    visible: true,
    sortOrder: 4,
  },
  {
    id: "svc-nails",
    slug: "nails",
    category: "nails",
    name: "Nails",
    tagline: "Acrylic · Gel · Manicure",
    description: "Clean, long-wearing manicures with detail work that stays crisp for weeks.",
    priceFromKobo: 700_000,
    showPrice: true,
    durationMins: 75,
    image: defaultImage("service:nails").src,
    visible: true,
    sortOrder: 5,
  },
  {
    id: "svc-hair",
    slug: "hair",
    category: "hair",
    name: "Hair",
    tagline: "Installation · Revamp · Braids",
    description:
      "Wig installs, revamps and braids, finished neatly so your hair matches the rest of the look.",
    priceFromKobo: 1_000_000,
    showPrice: true,
    durationMins: 180,
    image: defaultImage("service:hair").src,
    visible: true,
    sortOrder: 6,
  },
  {
    id: "svc-pedicure",
    slug: "pedicure",
    category: "pedicure",
    name: "Pedicure",
    tagline: "Women · Men",
    description:
      "A proper reset for tired feet: soak, scrub, shape and polish, finished with care.",
    priceFromKobo: 1_000_000,
    showPrice: true,
    durationMins: 60,
    image: defaultImage("service:pedicure").src,
    visible: true,
    sortOrder: 7,
  },
];

export const priceCategoryLabels: Record<PriceCategory, string> = {
  lashes: "Lash extensions",
  brows: "Brows",
  extras: "Extras",
  nails: "Nails",
  hair: "Hair",
  retail: "In-studio shop",
};

let order = 0;
const price = (
  category: PriceCategory,
  name: string,
  naira: number | [number, number],
  pricing: Pricing = "fixed",
  note?: string,
): PriceItem => ({
  id: `p-${category}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  category,
  name,
  note,
  pricing: Array.isArray(naira) ? "range" : pricing,
  priceKobo: (Array.isArray(naira) ? naira[0] : naira) * 100,
  priceMaxKobo: Array.isArray(naira) ? naira[1] * 100 : undefined,
  showPrice: true,
  visible: true,
  bookable: category !== "retail",
  sortOrder: ++order,
});

export const priceList: PriceItem[] = [
  price("lashes", "Classic set", 14000),
  price("lashes", "Hybrid set", 17000),
  price("lashes", "Full hybrid set", 20000),
  price("lashes", "Volume set", 25000),
  price("lashes", "Wet set", 18000),
  price("lashes", "Customized set", 40000),
  price("lashes", "Wispy", 5000),
  price("lashes", "Full wispy", 7000),
  { ...price("lashes", "Strip lashes", 0), showPrice: false },
  price("brows", "Ombré brows", 35000),
  price("brows", "Microblading", 35000),
  price("brows", "Combination", 40000, "fixed", "Ombré + microblading"),
  price("brows", "Brow tint & lamination", 18000),
  price("extras", "Bottom lash", 5000),
  price("extras", "Full bottom lash", 7000),
  price("extras", "Lash remover", 5000),
  price("extras", "Wispy effect", 5000),
  price("extras", "Full wispy", 7000),
  price("extras", "Semi-permanent tattoo", 15000, "from"),
  price("extras", "Piercings", 6000, "from"),
  price("nails", "Acrylic nails", 15000, "from"),
  price("nails", "Gel nails", 12000, "from"),
  price("nails", "Manicure", 7000),
  price("nails", "Pedicure", 10000),
  price("nails", "Pedicure (men)", 15000),
  price("hair", "Hair installation", 25000, "from"),
  price("hair", "Revamp & styling", 10000, "from"),
  price("hair", "Braids", 15000, "from"),
  price("retail", "Wigs", 35000, "from"),
  price("retail", "Wristwatches (Poedagar)", [28000, 38000]),
  price("retail", "Leather women's watches", [18000, 23000]),
  price("retail", "Jewelry", 10000, "from"),
  price("retail", "Perfumes", 15000, "from"),
  price("retail", "Glasses", 10000, "from"),
  price("retail", "Accessories", 5000, "from"),
];

/** Policy cards and the FAQ quote the deposit, so they are built in src/content/copy.ts. */

export const loyalty = [
  { visit: "3rd visit", discount: "10% off" },
  { visit: "6th visit", discount: "20% off" },
  { visit: "8th visit", discount: "30% off" },
  { visit: "10th visit", discount: "50% off" },
];

export const trainingCourses: TrainingCourse[] = [
  {
    id: "tr-lash",
    name: "Lash Extension Masterclass",
    duration: "2 weeks",
    feeKobo: 15_000_000,
    nextIntake: "January 2027",
    includes: ["Starter kit", "Live models", "Certificate", "After-class support"],
    visible: true,
    sortOrder: 1,
  },
  {
    id: "tr-brow",
    name: "Brow & Lamination Course",
    duration: "1 week",
    feeKobo: 10_000_000,
    nextIntake: "January 2027",
    includes: ["Mapping & shaping", "Lamination kit", "Certificate"],
    visible: true,
    sortOrder: 2,
  },
  {
    id: "tr-nails",
    name: "Beginner Nail Tech",
    duration: "2 weeks",
    feeKobo: 12_000_000,
    nextIntake: "February 2027",
    includes: ["Gel & acrylic", "Practice hands", "Certificate"],
    visible: true,
    sortOrder: 3,
  },
];

export const reviews: Review[] = [
  {
    id: "rv-1",
    author: "Temi A.",
    service: "Hybrid lashes",
    body: "My lashes lasted so well and everyone kept asking who did them. Soria is so patient with the details.",
    rating: 5,
    visible: true,
  },
  {
    id: "rv-2",
    author: "Bukola O.",
    service: "Brow lamination",
    body: "Finally brows that look like mine but better. The studio is clean and the vibe is calm.",
    rating: 5,
    visible: true,
  },
  {
    id: "rv-3",
    author: "Chioma E.",
    service: "Volume set",
    body: "Booked on WhatsApp, got a reply in minutes, and the set was exactly the look I showed her.",
    rating: 5,
    visible: true,
  },
  {
    id: "rv-4",
    author: "Aisha B.",
    service: "Spa pedicure",
    body: "One stop for real. Did my nails and pedicure in one visit and left feeling brand new.",
    rating: 5,
    visible: true,
  },
  {
    id: "rv-5",
    author: "Funmi K.",
    service: "Lash Masterclass",
    body: "The training was hands-on from day one. I'm now taking my own clients.",
    rating: 5,
    visible: true,
  },
];

export const galleryLabels = ["Lashes", "Glam", "Brows", "Nails", "Lashes", "Hair", "Studio", "Pedicure", "Brows"];

export const gallery: GalleryImage[] = galleryLabels.map((label, i) => {
  const { src, alt } = defaultImage(`gallery-${i + 1}` as ImageKey);
  return { id: `g${i + 1}`, src, alt, label };
});

export const story = {
  heading: "The hands behind the detail.",
  /** Paragraphs name the owner, so they are built in src/content/copy.ts (storyParagraphs). */
  images: [defaultImage("story-1").src, defaultImage("story-2").src],
};

export const experienceSteps = [
  {
    title: "Book your slot",
    body: "Pick a service and preferred time on the site. Your request comes straight to the studio on WhatsApp.",
  },
  {
    title: "Consult & design",
    body: "We talk through the look you want, your features and lifestyle, then map the right style for you.",
  },
  {
    title: "The treatment",
    body: "Relax in a clean, calm studio while every detail is done with care and precision.",
  },
  {
    title: "Aftercare",
    body: "Leave with simple aftercare tips and a reminder for your refill or next visit.",
  },
];

export const navLinks = [
  { href: "#services", label: "Services" },
  { href: "#prices", label: "Prices" },
  { href: "#gallery", label: "Gallery" },
  { href: "#training", label: "Training" },
  { href: "#visit", label: "Visit" },
];
