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

export type PriceItem = {
  id: string;
  category: ServiceCategory;
  name: string;
  note?: string;
  priceFromKobo: number;
  showPrice: boolean;
  visible: boolean;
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

export const business = {
  name: "Soria Beauty Studio",
  shortName: "Soria",
  owner: "Ibuoye Omoseke Omowumi",
  ownerAlias: "Soria",
  description:
    "Soria Beauty Studio is a one-stop beauty studio in Sango Ota for lash extensions, brows, semi-permanent brows, nails, hair and pedicure, plus hands-on beauty training.",
  phoneDisplay: "0810 759 7790",
  phoneE164: "+2348107597790",
  whatsapp: "2348107597790",
  email: "hello@soria.com.ng",
  instagram: "https://www.instagram.com/sorialash_and_browslounge/",
  instagramHandle: "@sorialash_and_browslounge",
  tiktok: "https://www.tiktok.com/@lashtechinsangoota_soria",
  tiktokHandle: "@lashtechinsangoota_soria",
  addressLines: ["Beside Fatgbems Filling Station", "Ijoko Road, Sango Ota", "Ogun State, Nigeria"],
  mapQuery: "Fatgbems Filling Station, Ijoko Road, Sango Ota, Ogun State",
  hours: [
    { days: "Monday – Saturday", hours: "9:00am – 7:00pm" },
    { days: "Sunday", hours: "1:00pm – 6:00pm" },
  ] satisfies OpeningHours[],
  tiktokLikes: "64K+",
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
    tagline: "Classic · Hybrid · Volume",
    description:
      "Custom-mapped sets designed around your eye shape, from a soft natural flutter to full, dramatic volume.",
    priceFromKobo: 1_500_000,
    showPrice: true,
    durationMins: 120,
    image: "/images/stock/lash-d.jpg",
    visible: true,
    sortOrder: 1,
  },
  {
    id: "svc-brow-artistry",
    slug: "brow-artistry",
    category: "brows",
    name: "Brow artistry",
    tagline: "Shaping · Lamination · Tint",
    description:
      "Brows mapped to balance your features, then shaped, laminated or tinted for a clean, defined finish.",
    priceFromKobo: 800_000,
    showPrice: true,
    durationMins: 45,
    image: "/images/stock/brow-a.jpg",
    visible: true,
    sortOrder: 2,
  },
  {
    id: "svc-semi-permanent-brows",
    slug: "semi-permanent-brows",
    category: "brows",
    name: "Semi-permanent brows",
    tagline: "Microblading · Ombré · Combo",
    description:
      "Long-lasting, natural-looking brows. Every procedure starts with a consultation on suitability and aftercare.",
    priceFromKobo: 4_500_000,
    showPrice: true,
    durationMins: 150,
    image: "/images/stock/brow-c.jpg",
    visible: true,
    sortOrder: 3,
  },
  {
    id: "svc-strip-lashes",
    slug: "strip-lashes",
    category: "lashes",
    name: "Strip lashes",
    tagline: "Everyday · Occasion · Bridal",
    description: "Quick, flawless strip lash application for an event, a shoot or simply a good day.",
    priceFromKobo: 300_000,
    showPrice: true,
    durationMins: 20,
    image: "/images/stock/eye-a.jpg",
    visible: true,
    sortOrder: 4,
  },
  {
    id: "svc-nails",
    slug: "nails",
    category: "nails",
    name: "Nails",
    tagline: "Gel · Acrylic · Nail art",
    description: "Clean, long-wearing manicures with detail work that stays crisp for weeks.",
    priceFromKobo: 600_000,
    showPrice: true,
    durationMins: 75,
    image: "/images/stock/nail-b.jpg",
    visible: true,
    sortOrder: 5,
  },
  {
    id: "svc-hair",
    slug: "hair",
    category: "hair",
    name: "Hair",
    tagline: "Braids · Styling · Treatments",
    description: "Neat, protective styles and finishing touches so your hair matches the rest of the look.",
    priceFromKobo: 1_000_000,
    showPrice: true,
    durationMins: 180,
    image: "/images/stock/hair-b.jpg",
    visible: true,
    sortOrder: 6,
  },
  {
    id: "svc-pedicure",
    slug: "pedicure",
    category: "pedicure",
    name: "Pedicure",
    tagline: "Classic · Spa · Gel toes",
    description: "A proper reset for tired feet: soak, scrub, shape and polish, finished with care.",
    priceFromKobo: 700_000,
    showPrice: true,
    durationMins: 60,
    image: "/images/stock/pedi-a.jpg",
    visible: true,
    sortOrder: 7,
  },
];

const price = (
  id: string,
  category: ServiceCategory,
  name: string,
  naira: number,
  sortOrder: number,
  note?: string,
): PriceItem => ({
  id,
  category,
  name,
  note,
  priceFromKobo: naira * 100,
  showPrice: true,
  visible: true,
  sortOrder,
});

export const priceList: PriceItem[] = [
  price("p-classic", "lashes", "Classic set", 15000, 1, "Natural, one-to-one"),
  price("p-hybrid", "lashes", "Hybrid set", 18000, 2, "Classic + volume blend"),
  price("p-volume", "lashes", "Volume set", 22000, 3, "Full and fluffy"),
  price("p-mega", "lashes", "Mega volume", 28000, 4, "Maximum drama"),
  price("p-refill", "lashes", "Refill (2–3 weeks)", 10000, 5),
  price("p-strip", "lashes", "Strip lashes", 3000, 6, "Lashes included"),
  price("p-shape", "brows", "Brow shaping", 5000, 1),
  price("p-lami", "brows", "Brow lamination", 12000, 2, "Includes tint"),
  price("p-tint", "brows", "Brow tint", 6000, 3),
  price("p-micro", "brows", "Microblading", 45000, 4, "Touch-up included"),
  price("p-ombre", "brows", "Ombré powder brows", 55000, 5, "Touch-up included"),
  price("p-gelhand", "nails", "Gel polish (hands)", 6000, 1),
  price("p-acrylic", "nails", "Acrylic full set", 12000, 2),
  price("p-art", "nails", "Nail art", 2000, 3, "Per set, from"),
  price("p-braids", "hair", "Knotless braids", 25000, 1, "Hair not included"),
  price("p-cornrows", "hair", "Cornrows", 10000, 2),
  price("p-wash", "hair", "Wash & treatment", 8000, 3),
  price("p-pedi", "pedicure", "Classic pedicure", 7000, 1),
  price("p-spa", "pedicure", "Spa pedicure", 12000, 2, "Scrub, mask & massage"),
  price("p-geltoes", "pedicure", "Gel toes", 5000, 3),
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

export const gallery: GalleryImage[] = [
  { id: "g1", src: "/images/stock/lash-c.jpg", alt: "Lash extension application close-up", label: "Lashes" },
  { id: "g2", src: "/images/stock/hero-b.jpg", alt: "Glowing portrait with defined lashes", label: "Glam" },
  { id: "g3", src: "/images/stock/brow-b.jpg", alt: "Side profile with sculpted brows", label: "Brows" },
  { id: "g4", src: "/images/stock/nail-a.jpg", alt: "Manicure in progress", label: "Nails" },
  { id: "g5", src: "/images/stock/eye-b.jpg", alt: "Closed eye with full lash set", label: "Lashes" },
  { id: "g6", src: "/images/stock/hair-a.jpg", alt: "Textured braids detail", label: "Hair" },
  { id: "g7", src: "/images/stock/makeup-a.jpg", alt: "Client during a beauty session", label: "Studio" },
  { id: "g8", src: "/images/stock/pedi-b.jpg", alt: "Pedicure polish detail", label: "Pedicure" },
  { id: "g9", src: "/images/stock/hero-c.jpg", alt: "Portrait with natural brows", label: "Brows" },
];

export const story = {
  heading: "The hands behind the detail.",
  paragraphs: [
    "Soria Beauty Studio is the work of Ibuoye Omoseke Omowumi, known to her clients simply as Soria. What started with lashes has grown into a one-stop studio for the details that make you feel put together.",
    "Every appointment starts with a conversation about the look you want, then gets the time and precision it deserves. No rushing, no copy-paste sets, just beauty that suits you.",
  ],
  images: ["/images/stock/makeup-b.jpg", "/images/stock/lash-b.jpg"],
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
    a: "Tap any Book button to send your request on WhatsApp with your service and preferred time. Your slot is confirmed once the studio replies.",
  },
  {
    q: "Do I need to pay a deposit?",
    a: "Some services need a deposit to secure your slot. The studio will confirm the amount and payment details when your booking is confirmed.",
  },
  {
    q: "How long do lash extensions last?",
    a: "With good aftercare, a set looks its best for 2–3 weeks. Refills keep them full without starting over.",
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
