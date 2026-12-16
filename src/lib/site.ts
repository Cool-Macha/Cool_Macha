// Central store settings. Edit here to change shipping rates, socials, menus and banners.

export const site = {
  name: "Cool Macha",
  tagline: "Ultimate Mass Wear",
  description: "Premium Tamil cinema inspired T-shirts, oversized tees, hoodies and more. Made for Malaysia.",
  currency: "MYR",
  email: "hello@coolmacha.my",
  whatsapp: "+60 12-345 6789", // TODO: replace with the real number
  address: "Kuala Lumpur, Malaysia",
  socials: {
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/",
    facebook: "https://facebook.com/",
  },
};

export const shippingConfig = {
  // Rates in sen
  westRate: 800,
  eastRate: 1500,
  westFreeFrom: 15000,
  eastFreeFrom: 25000,
  codEnabled: true,
  codFee: 500,
  codMaxTotal: 50000,
  eastStates: ["Sabah", "Sarawak", "W.P. Labuan"],
};

export const malaysianStates = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Pulau Pinang",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
  "W.P. Kuala Lumpur",
  "W.P. Labuan",
  "W.P. Putrajaya",
];

export const mainNav = [
  { label: "New Arrivals", href: "/collections/new-arrivals" },
  { label: "T-Shirts", href: "/collections/t-shirts" },
  { label: "Oversized Tees", href: "/collections/oversized-tees", badge: "Bestseller" },
  { label: "Hoodies", href: "/collections/hoodies" },
  { label: "Mass Dialogues", href: "/collections/mass-dialogues" },
  { label: "Villain Era", href: "/collections/villain-era" },
  { label: "Kids", href: "/collections/kids" },
  { label: "Posters", href: "/collections/posters" },
  { label: "Mystery Sale", href: "/collections/mystery-sale", hot: true },
];

export const heroSlides = [
  {
    eyebrow: "New drop",
    title: "Ultimate\nMass Wear",
    body: "Premium Tamil cinema inspired tees. Bold prints, soft cotton, sizes S to 5XL.",
    cta: "Shop the drop",
    href: "/collections/new-arrivals",
    image: "/products/villain-era-oversized-1.webp",
    theme: "dark",
  },
  {
    eyebrow: "Mystery Sale",
    title: "Up to\n60% off",
    body: "Limited stock on mystery picks. Once they're gone, they're gone.",
    cta: "Grab a deal",
    href: "/collections/mystery-sale",
    image: "/products/climax-fight-hoodie-1.webp",
    theme: "yellow",
  },
  {
    eyebrow: "Retro Kollywood",
    title: "First Day\nFirst Show",
    body: "Single-screen nostalgia, hand-lettered for the new generation.",
    cta: "Explore retro",
    href: "/collections/retro-kollywood",
    image: "/products/first-day-first-show-tee-1.webp",
    theme: "cream",
  },
] as const;

export const announcements = [
  "Free shipping in West Malaysia on orders above RM150",
  "Pay with FPX, DuitNow QR, cards, Touch 'n Go & GrabPay",
  "Use code MACHA10 for 10% off your first order",
];
