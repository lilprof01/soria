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
  body: string;
  rating: number;
  visible: boolean;
};

export type GalleryImage = {
  id: string;
  src: string;
  alt: string;
  label: string;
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
};

/** Where the 50% booking deposit is paid until online payment is added. */
export const payment = {
  bankName: "TAJ Bank",
  accountNumber: "0008076521",
  accountName: "OMOSEEKE OMOWUNMI IBUOYE",
};

/** Booking engine settings. Start times are on the hour only. */
export const booking = {
  firstHour: 8,
  /** Last bookable start time (7pm), so appointments finish by 8pm closing. */
  lastHour: 19,
  daysAhead: 30,
  timeZone: "Africa/Lagos",
  depositPercent: 50,
};

export type Business = typeof business;
export type Payment = typeof payment;
export type BookingSettings = typeof booking;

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

export const policies = {
  items: [
    { title: "50% deposit", body: "Pay half upfront to lock in your appointment." },
    { title: "Fixed prices", body: "Our prices are non-negotiable." },
    { title: "Refill in 2-3 weeks", body: "Recommended to keep lashes full." },
    { title: "Lash fall-off cover", body: "Excessive fall-off within 3 days? We fix it free." },
  ],
};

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
  paragraphs: [
    "Soria Beauty Studio is the work of Ibuoye Omoseeke Omowunmi, known to her clients simply as Soria. What started with lashes has grown into a one-stop studio for the details that make you feel put together.",
    "Every appointment starts with a conversation about the look you want, then gets the time and precision it deserves. No rushing, no copy-paste sets, just beauty that suits you.",
  ],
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

export const faqs = [
  {
    q: "How do I book an appointment?",
    a: "Pick your services on the site, choose a date and an hourly time between 8am and 7pm, then tap Book now. Your request opens in WhatsApp with every detail filled in. Pay the 50% deposit and send proof of payment on WhatsApp, and your slot is confirmed once the studio replies.",
  },
  {
    q: "Do I need to pay a deposit?",
    a: "Yes. A deposit of 50% of your service price locks in your appointment. Pay it to TAJ Bank, account 0008076521, then send proof of payment to the studio on WhatsApp. Our prices are fixed and non-negotiable.",
  },
  {
    q: "Where is Soria Beauty Studio?",
    a: "Soria Beauty Studio is at Fatgbems Filling Station, Ijoko Road, Sango Ota, Ogun State: the first filling station after the Sango under-bridge, Jamodam. We serve clients from Sango Ota, Ota, Ijoko, Agbado and Ifo.",
  },
  {
    q: "What are your opening hours?",
    a: "We are open every day, Monday to Sunday, from 8am to 8pm. All visits are by appointment.",
  },
  {
    q: "How much are lash extensions in Sango Ota at Soria?",
    a: "Lash extensions at Soria Beauty Studio start at ₦14,000 for a classic set. A hybrid set is ₦17,000, a wet set ₦18,000, a full hybrid set ₦20,000, a volume set ₦25,000 and a customized set ₦40,000.",
  },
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

export const navLinks = [
  { href: "#services", label: "Services" },
  { href: "#prices", label: "Prices" },
  { href: "#gallery", label: "Gallery" },
  { href: "#training", label: "Training" },
  { href: "#visit", label: "Visit" },
];
