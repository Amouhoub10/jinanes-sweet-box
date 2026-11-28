import cookieThumb from "@/assets/cookie-thumb.jpg";
import chocolatChipsImage from "@/assets/menu/Chocolat_chips_cookie.jpeg";
import espressoImage from "@/assets/menu/Espresso_cookie.jpeg";
import kinderImage from "@/assets/menu/Kinder.jpeg";
import kunafaPistachioImage from "@/assets/menu/Kunafa_pistachio_cookie.jpeg";
import marshmallowImage from "@/assets/menu/Marshmallow_cookie.jpeg";
import nutellaImage from "@/assets/menu/Nutella_cookie.jpeg";
import pistachioImage from "@/assets/menu/Pistachio_cookie.jpeg";
import redVelvetImage from "@/assets/menu/Red_velvet_cookie.jpeg";
import tripleChocolateImage from "@/assets/menu/Triple_chocolate_cookie.jpeg";
import whiteChocolateImage from "@/assets/menu/white_chocolate.png";
import CookiesLotus from "@/assets/menu/Cookies_Lotus.png";
import doubleChocolateImage from "@/assets/menu/doubleChoclate.avif";
import classicCookieImage from "@/assets/menu/classic.avif";
import chocolateChipsNutsImage from "@/assets/menu/nuts.avif";
import crinkleImage from "@/assets/menu/crinkle.png";
import oreoImage from "@/assets/menu/oreo.png";
import miniScopImage from "@/assets/menu/mini_scop.png";
import miniCookiesImage1 from "@/assets/menu/mini_cookies.png";
import miniCookiesImage2 from "@/assets/menu/mini_cookies2.png";
import brookiesImage from "@/assets/menu/brookies.png";
import cookieBitesImage from "@/assets/menu/cookie_bites.png";
import cupCookiesImage from "@/assets/menu/cup_cookies.png";
import cupCookiesPrestigeImage from "@/assets/menu/cup_cookie_prestige.png";
import cookieCakeImage from "@/assets/menu/cookie_cake.png";
import cookieCake2Image from "@/assets/menu/cookie_cake2.png";
import matildaCakeImage from "@/assets/menu/matilda_cake.png";
import matildaCakeGanacheImage from "@/assets/menu/matilda_cake_ganache.png";
import matildaCakeNutellaImage from "@/assets/menu/matilda_cake_nutella.png";
import matildaCakePistachioImage from "@/assets/menu/matilda_cake_pistachio.png";
import cake_citron from "@/assets/menu/cake_citron.png";
import doubleChocolateCookie from "@/assets/menu/double_choclate.png";
import lotusCookie from "@/assets/menu/lotus_cookies.png";
import brownieCookieImage from "@/assets/menu/brownies_cookies.png";
import mmsImage from "@/assets/menu/m&m_cookie.png";
import ferreroCookie from "@/assets/menu/ferrero_cookie.png";
import rafaelloCookie from "@/assets/menu/rafaello_cookie.png";
import lemonCookie from "@/assets/menu/lemon_cookie.png";
import choclatChipCookieNuts from "@/assets/menu/chocolat_chips_nuts.png";

import box6Brownies from "@/assets/menu/box6_brownies.png";
import box9Brownies from "@/assets/menu/box9_brownies.png";
import birthdayDecoreBrownies from "@/assets/menu/birthday_decore_brownies.png";
import cheseCakeBrownies1 from "@/assets/menu/cheseCake_brownies1.png";
import cheseCakeBrownies2 from "@/assets/menu/cheseCake_brownies2.png";
import redVelvetBrownies from "@/assets/menu/Red_velvet_white_chocolate_brownies.png";
import browniesFilledGanache1 from "@/assets/menu/Brownies_filled_ganache_chocolate1.png";
import browniesFilled from "@/assets/menu/Brownies_filled.png";
import browniesFilledGanache2 from "@/assets/menu/brownies_Filled_Ganache2.png";
import miniBrownies25 from "@/assets/menu/Mini_brownies_25.png";
import browniesFilledPersonnalise from "@/assets/menu/Brownies_filled_personnalisé.png";
import lemonAndBlueberryCookie from "@/assets/menu/lemon_blueberry.png";
import raspberryCookie from "@/assets/menu/Rasberry.png";
import cremeBruleeCookie from "@/assets/menu/Cream-brûlée.png";
import pecanCookieImage from "@/assets/menu/Pecan_cookie.jpg";

export type Cookie = {
  id: string;
  name: {
    ar: string;
    en: string;
  };
  pricePerPiece: number;
  category: "classic" | "special";
  imageUrl?: string;
  inStock: boolean;
};

export type BoxOption = {
  id: string;
  pieces: number;
  price: number;
};

/**
 * Single source of truth for the menu. The box builder, single-item grid and
 * stock badges all read from here. Later this can be swapped for a live
 * (Firestore) read without touching the components.
 */
export const COOKIES: Cookie[] = [
  {
    id: "chocolat-chips",
    name: { ar: "رقائق الشوكولاتة", en: "Chocolate Chip" },
    pricePerPiece: 14,
    category: "classic",
    imageUrl: chocolatChipsImage,
    inStock: true,
  },
  {
    id: "nutella",
    name: { ar: "نوتيلا", en: "Nutella" },
    pricePerPiece: 15,
    category: "classic",
    imageUrl: nutellaImage,
    inStock: true,
  },
  {
    id: "pistache",
    name: { ar: "فستق", en: "Pistachio" },
    pricePerPiece: 17,
    category: "classic",
    imageUrl: pistachioImage,
    inStock: true,
  },
  {
    id: "kunafa-pistache",
    name: { ar: "كنافة بالفستق", en: "Kunafa Pistachio" },
    pricePerPiece: 18,
    category: "classic",
    imageUrl: kunafaPistachioImage,
    inStock: true,
  },
  {
    id: "kinder",
    name: { ar: "كيندر", en: "Kinder" },
    pricePerPiece: 16,
    category: "classic",
    imageUrl: kinderImage,
    inStock: true,
  },
  {
    id: "red-velvet-white-chocolate",
    name: { ar: "ريد ڤيلفت بالشوكولاتة البيضاء", en: "Red Velvet White Chocolate" },
    pricePerPiece: 16,
    category: "classic",
    imageUrl: redVelvetImage,
    inStock: true,
  },
  {
    id: "lotus",
    name: { ar: "لوتس", en: "Lotus" },
    pricePerPiece: 15,
    category: "classic",
    inStock: true,
    imageUrl: lotusCookie,
  },
  {
    id: "white-chocolate",
    name: { ar: "شوكولاتة بيضاء", en: "White Chocolate" },
    pricePerPiece: 15,
    category: "classic",
    imageUrl: whiteChocolateImage,
    inStock: true,
  },
  {
    id: "classic",
    name: { ar: "كلاسيك", en: "Classic" },
    pricePerPiece: 16,
    category: "classic",
    inStock: true,
    imageUrl: classicCookieImage,
  },
  {
    id: "triple-chocolate",
    name: { ar: "شوكولاتة ثلاثية", en: "Triple Chocolate" },
    pricePerPiece: 16,
    category: "classic",
    imageUrl: tripleChocolateImage,
    inStock: true,
  },
  {
    id: "double-chocolate",
    name: { ar: "شوكولاتة مزدوجة", en: "Double Chocolate" },
    pricePerPiece: 16,
    category: "classic",
    inStock: true,
    imageUrl: doubleChocolateCookie,
  },
  {
    id: "smors",
    name: { ar: "سمورز", en: "S'mores" },
    pricePerPiece: 16,
    category: "classic",
    imageUrl: marshmallowImage,
    inStock: true,
  },
  {
    id: "espresso",
    name: { ar: "إسبريسو", en: "Espresso" },
    pricePerPiece: 15,
    category: "classic",
    imageUrl: espressoImage,
    inStock: true,
  },
  {
    id: "brownies",
    name: { ar: "براونيز", en: "Brownies" },
    pricePerPiece: 16,
    category: "classic",
    inStock: true,
    imageUrl: brownieCookieImage,
  },
  {
    id: "chocolat-chips-nuts",
    name: { ar: "رقائق الشوكولاتة والمكسرات", en: "Chocolate Chips & Nuts" },
    pricePerPiece: 15,
    category: "classic",
    inStock: true,
    imageUrl: choclatChipCookieNuts,
  },
  {
    id: "rafaello",
    name: { ar: "رافايلو", en: "Rafaello" },
    pricePerPiece: 17,
    category: "special",
    inStock: true,
    imageUrl: rafaelloCookie,
  },
  {
    id: "lemon",
    name: { ar: "ليمون", en: "Lemon" },
    pricePerPiece: 16,
    category: "special",
    inStock: true,
    imageUrl: lemonCookie,
  },
  {
    id: "mms",
    name: { ar: "إم آند إمز", en: "M&M's" },
    pricePerPiece: 16,
    category: "special",
    inStock: true,
    imageUrl: mmsImage,
  },
  {
    id: "ferrero",
    name: { ar: "فيريرو", en: "Ferrero" },
    pricePerPiece: 17,
    category: "special",
    inStock: true,
    imageUrl: ferreroCookie,
  },
  {
    id: "kit-kat",
    name: { ar: "كيت كات", en: "Kit Kat" },
    pricePerPiece: 17,
    category: "special",
    inStock: true,
    imageUrl: pecanCookieImage,
  },
  {
    id: "oreo",
    name: { ar: "أوريو", en: "Oreo" },
    pricePerPiece: 16,
    category: "special",
    inStock: true,
    imageUrl: oreoImage,
  },
  {
    id: "raspberry",
    name: { ar: "توت العليق", en: "Raspberry" },
    pricePerPiece: 16,
    category: "special",
    inStock: true,
    imageUrl: raspberryCookie,
  },
  {
    id: "tiramisu",
    name: { ar: "تيراميسو", en: "Tiramisu" },
    pricePerPiece: 16,
    category: "special",
    inStock: true,
  },
  {
    id: "crinkle",
    name: { ar: "كرينكل", en: "Crinkle" },
    pricePerPiece: 16,
    category: "special",
    inStock: true,
    imageUrl: crinkleImage,
  },
  {
    id: "pecan",
    name: { ar: "بيكان", en: "Pecan" },
    pricePerPiece: 17,
    category: "special",
    inStock: true,
  },
  {
    id: "matilda",
    name: { ar: "ماتيلدا", en: "Matilda" },
    pricePerPiece: 16,
    category: "special",
    inStock: true,
  },
  {
    id: "lemon and myrtille",
    name: { ar: "ليمون وتوت أزرق", en: "Lemon & Myrtille" },
    pricePerPiece: 17,
    category: "special",
    inStock: true,
    imageUrl: lemonAndBlueberryCookie,
  },
  {
    id: "raspberry-pistachio",
    name: { ar: "توت العليق والفستق", en: "Raspberry & Pistachio" },
    pricePerPiece: 17,
    category: "special",
    inStock: true,
  },
  {
    id: "carrot-cake",
    name: { ar: "كيكة الجزر", en: "Carrot Cake" },
    pricePerPiece: 16,
    category: "special",
    inStock: true,
  },
  {
    id: "almond-croissant",
    name: { ar: "كرواسون اللوز", en: "Almond Croissant" },
    pricePerPiece: 16,
    category: "special",
    inStock: true,
  },
  {
    id:"Crème Brûlée Cookie",
    name: { ar: "كريم بروليه", en: "Crème Brûlée" },
    pricePerPiece: 17,
    category: "special",
    inStock: true,
    imageUrl: cremeBruleeCookie,
  },
].map((cookie) => ({
  ...cookie,
  imageUrl: cookie.imageUrl ?? cookieThumb,
})) as Cookie[];

/** Box prices are FIXED — never the sum of the per-piece prices. */
export const BOX_OPTIONS: BoxOption[] = [
  { id: "cookie-box-6", pieces: 6, price: 100 },
  { id: "cookie-box-9", pieces: 9, price: 130 },
  { id: "cookie-box-12", pieces: 12, price: 180 },
];

export const classicCookies = () => COOKIES.filter((c) => c.category === "classic");
export const specialCookies = () => COOKIES.filter((c) => c.category === "special");
export const getCookie = (id: string) => COOKIES.find((c) => c.id === id);
export const getCookieName = (cookie: Cookie | undefined, locale: "ar" | "en") =>
  cookie ? cookie.name[locale] : "";

export const WHATSAPP_NUMBER = "212687550604";
export const INSTAGRAM_URL = "https://www.instagram.com/jinane_sweets/";
export const TIKTOK_URL = "https://www.tiktok.com/@jinanesweet?is_from_webapp=1&sender_device=pc";

// ─── Mini Scop ───────────────────────────────────────────────────────────────

export type ScopFlavor = {
  id: string;
  name: { ar: string; en: string };
  emoji: string;
};

export const SCOP_FLAVORS: ScopFlavor[] = [
  { id: "nutella", name: { ar: "نوتيلا", en: "Nutella" }, emoji: "" },
  { id: "kinder", name: { ar: "كيندر", en: "Kinder" }, emoji: "" },
  {
    id: "red-velvet-wc",
    name: { ar: "ريد فيلفت وشوك. بيضاء", en: "Red Velvet White Choc" },
    emoji: "",
  },
  { id: "pistache", name: { ar: "فستق", en: "Pistache" }, emoji: "" },
  { id: "kunafa", name: { ar: "كنافة", en: "Kunafa" }, emoji: "" },
  { id: "chocolat-belge", name: { ar: "شوكولاتة بلجيكية", en: "Chocolat Belge" }, emoji: "" },
];

export const MINI_SCOP_PRICE = 30;
export const MINI_SCOP_IMAGE = miniScopImage;

// ─── Mini Cookies ─────────────────────────────────────────────────────────────

export type MiniCookieFlavor = {
  id: string;
  name: { ar: string; en: string };
};

export const MINI_COOKIE_FLAVORS: MiniCookieFlavor[] = [
  { id: "mc-nutella", name: { ar: "نوتيلا", en: "Nutella" } },
  { id: "mc-white-choc", name: { ar: "شوكولاتة بيضاء", en: "White Chocolate" } },
  { id: "mc-pistache", name: { ar: "فستق", en: "Pistache" } },
  { id: "mc-lemon", name: { ar: "ليمون", en: "Lemon" } },
  { id: "mc-crinkle", name: { ar: "كرينكل", en: "Crinkle" } },
  { id: "mc-kunafa", name: { ar: "كنافة", en: "Kunafa" } },
  { id: "mc-kinder", name: { ar: "كيندر", en: "Kinder" } },
  { id: "mc-lotus", name: { ar: "لوتس", en: "Lotus" } },
];

export type MiniCookieTier = {
  id: string;
  qty: number;
  price: number;
  flavorCount: number;
  cookiesPerFlavor: number;
};

export const MINI_COOKIE_TIERS: MiniCookieTier[] = [
  { id: "mc-12", qty: 12, price: 100, flavorCount: 4, cookiesPerFlavor: 3 },
  { id: "mc-24", qty: 24, price: 170, flavorCount: 6, cookiesPerFlavor: 4 },
];

export const MINI_COOKIES_IMAGES = [miniCookiesImage1, miniCookiesImage2];

// ─── Brookies ─────────────────────────────────────────────────────────────────

export type BrookieOption = {
  id: "none" | "kinder" | "nutella";
  name: { ar: string; en: string };
  price: number;
};

export const BROOKIES_IMAGE = brookiesImage;

export const BROOKIE_OPTIONS: BrookieOption[] = [
  { id: "none", name: { ar: "كلاسيك (بدون حشوة)", en: "Classic (No filling)" }, price: 160 },
  { id: "kinder", name: { ar: "حشوة كيندر", en: "Kinder filling" }, price: 180 },
  { id: "nutella", name: { ar: "حشوة نوتيلا", en: "Nutella filling" }, price: 180 },
];

// ─── Cookie Bites ─────────────────────────────────────────────────────────────

export type CookieBiteFlavor = {
  id: "cacao" | "classic" | "red-velvet";
  name: { ar: string; en: string };
};

export const COOKIE_BITE_FLAVORS: CookieBiteFlavor[] = [
  { id: "cacao", name: { ar: "كاكاو", en: "Cacao" } },
  { id: "classic", name: { ar: "كلاسيك", en: "Classic" } },
  { id: "red-velvet", name: { ar: "ريد فيلفت", en: "Red Velvet" } },
];

export type CookieBiteSauce = {
  id: "chocolat-belge" | "white-chocolate" | "nutella";
  name: { ar: string; en: string };
};

export const COOKIE_BITE_SAUCES: CookieBiteSauce[] = [
  { id: "chocolat-belge", name: { ar: "شوكولاتة بلجيكية", en: "Belgian Chocolate" } },
  { id: "white-chocolate", name: { ar: "شوكولاتة بيضاء", en: "White Chocolate" } },
  { id: "nutella", name: { ar: "نوتيلا", en: "Nutella" } },
];

export const COOKIE_BITES_PRICE = 75;
export const COOKIE_BITES_QTY = 30;
export const COOKIE_BITES_IMAGE = cookieBitesImage;

// ─── Cup Cookies ──────────────────────────────────────────────────────────────

export type CupCookieClassicFlavor = {
  id: string;
  name: { ar: string; en: string };
};

export const CUP_COOKIE_CLASSIC_FLAVORS: CupCookieClassicFlavor[] = [
  { id: "cc-lotus", name: { ar: "لوتس", en: "Lotus" } },
  { id: "cc-pistache", name: { ar: "فستق", en: "Pistache" } },
  { id: "cc-white-choc", name: { ar: "شوكولاتة بيضاء", en: "White Chocolate" } },
  { id: "cc-kunafa-belge", name: { ar: "كنافة شوكولاتة بلجيكية", en: "Kunafa Chocolat Belge" } },
  { id: "cc-nutella", name: { ar: "نوتيلا", en: "Nutella" } },
  { id: "cc-kinder", name: { ar: "كيندر", en: "Kinder" } },
];

export type CupCookieClassicTier = {
  id: string;
  qty: number;
  price: number;
};

export const CUP_COOKIE_CLASSIC_TIERS: CupCookieClassicTier[] = [
  { id: "ccc-12", qty: 12, price: 100 },
  { id: "ccc-24", qty: 24, price: 170 },
];

export type CupCookiePrestigeFlavor = {
  id: string;
  name: { ar: string; en: string };
};

export const CUP_COOKIE_PRESTIGE_FLAVORS: CupCookiePrestigeFlavor[] = [
  { id: "ccp-tiramisu", name: { ar: "تيراميسو", en: "Tiramisu" } },
  { id: "ccp-creme-brule", name: { ar: "كريم بروليه", en: "Crème Brûlée" } },
  { id: "ccp-citron", name: { ar: "ليمون", en: "Citron" } },
  { id: "ccp-pistache", name: { ar: "فستق", en: "Pistache" } },
  { id: "ccp-crumble", name: { ar: "كرامبل", en: "Crumble" } },
];

export type CupCookiePrestigeTier = {
  id: string;
  qty: number;
  price: number;
};

export const CUP_COOKIE_PRESTIGE_TIERS: CupCookiePrestigeTier[] = [
  { id: "ccp-12", qty: 12, price: 140 },
];

export const CUP_COOKIES_IMAGE = cupCookiesImage;
export const CUP_COOKIES_PRESTIGE_IMAGE = cupCookiesPrestigeImage;

// ─── Cookie Cake ──────────────────────────────────────────────────────────────

export type CookieCakeSize = {
  id: "small" | "big";
  name: { ar: string; en: string };
  basePrice: number;
};

export const COOKIE_CAKE_SIZES: CookieCakeSize[] = [
  { id: "small", name: { ar: "صغيرة", en: "Small" }, basePrice: 70 },
  { id: "big", name: { ar: "كبيرة", en: "Big" }, basePrice: 160 },
];

export type CookieCakeOption = {
  id: "none" | "kunafa-pistach" | "pistache";
  name: { ar: string; en: string };
  extra: number;
};

export const COOKIE_CAKE_OPTIONS: CookieCakeOption[] = [
  { id: "none", name: { ar: "بدون إضافة", en: "No extra" }, extra: 0 },
  { id: "kunafa-pistach", name: { ar: "كنافة بيستاش", en: "Kunafa Pistach" }, extra: 15 },
  { id: "pistache", name: { ar: "بيستاش", en: "Pistache" }, extra: 15 },
];

export const COOKIE_CAKE_IMAGES = [cookieCakeImage, cookieCake2Image];

// ─── Cake Slices ─────────────────────────────────────────────────────────────

export type CakeSlice = {
  id: string;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  price: number;
  image: string;
};

export const CAKE_SLICES: CakeSlice[] = [
  {
    id: "matilda-ganache-belge",
    name: {
      ar: "سلايس ماتيلدا بغاناش شوكولاتة بلجيكية",
      en: "Matilda Slice — Ganache Chocolat Belge",
    },
    description: {
      ar: "كيكة ماتيلدا مع غاناش شوكولاتة بلجيكية كريمية",
      en: "Matilda cake with creamy Belgian chocolate ganache",
    },
    price: 30,
    image: matildaCakeImage,
  },
  {
    id: "matilda-kunafa-pistachio",
    name: { ar: "سلايس ماتيلدا بكنافة بيستاشيو", en: "Matilda Slice — Kunafa Pistachio" },
    description: {
      ar: "كيكة ماتيلدا مع كنافة وكريمة البيستاشيو",
      en: "Matilda cake with kunafa and pistachio cream",
    },
    price: 40,
    image: matildaCakePistachioImage,
  },
  {
    id: "ganache-nutella",
    name: { ar: "سلايس غاناش نوتيلا", en: "Ganache Nutella Slice" },
    description: {
      ar: "سلايس كيك كريمي بغاناش نوتيلا لذيذ",
      en: "Creamy cake slice with rich Nutella ganache",
    },
    price: 30,
    image: matildaCakeNutellaImage,
  },
];

// ─── Cakes ───────────────────────────────────────────────────────────────────

export type Cake = {
  id: string;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  price: number;
  image: string;
  badge?: { ar: string; en: string };
};

export const CAKES: Cake[] = [
  {
    id: "matilda-ganache-belge-16",
    name: {
      ar: "كيكة ماتيلدا غاناش شوكولاتة بلجيكية",
      en: "Matilda Cake — Ganache Chocolat Belge",
    },
    description: {
      ar: "كيكة ماتيلدا كاملة مع غاناش شوكولاتة بلجيكية — 16 قطعة",
      en: "Full Matilda cake with Belgian chocolate ganache — 16 pcs",
    },
    price: 180,
    image: matildaCakeGanacheImage,
    badge: { ar: "16 قطعة", en: "16 pcs" },
  },
  {
    id: "cake-citron",
    name: { ar: "كيكة ليمون", en: "Cake Citron" },
    description: {
      ar: "كيكة ليمون منعشة وخفيفة بطعم حامض ومميز",
      en: "Light and refreshing lemon cake with a distinctive citrus taste",
    },
    price: 80,
    image: cake_citron,
  },
];

export type MenuCatalogSection = "cookies" | "brownies" | "slices" | "cakes";

export type MenuCatalogItem = {
  id: string;
  section: MenuCatalogSection;
  sectionLabel: string;
  nameAr: string;
  nameEn: string;
  price: number;
  inStock: boolean;
  imageCount: number;
};

const MENU_SECTION_ORDER: Record<MenuCatalogSection, number> = {
  cookies: 0,
  brownies: 1,
  slices: 2,
  cakes: 3,
};

export function getMenuCatalog(): MenuCatalogItem[] {
  return [
    ...COOKIES.map((cookie) => ({
      id: cookie.id,
      section: "cookies" as const,
      sectionLabel: "Cookies",
      nameAr: cookie.name.ar,
      nameEn: cookie.name.en,
      price: cookie.pricePerPiece,
      inStock: cookie.inStock,
      imageCount: cookie.imageUrl ? 1 : 0,
    })),
    ...BROWNIES_PRODUCTS.map((product) => ({
      id: product.id,
      section: "brownies" as const,
      sectionLabel: "Brownies",
      nameAr: product.name.ar,
      nameEn: product.name.en,
      price: product.price,
      inStock: true,
      imageCount: product.images.length,
    })),
    ...CAKE_SLICES.map((slice) => ({
      id: slice.id,
      section: "slices" as const,
      sectionLabel: "Cake slices",
      nameAr: slice.name.ar,
      nameEn: slice.name.en,
      price: slice.price,
      inStock: true,
      imageCount: 1,
    })),
    ...CAKES.map((cake) => ({
      id: cake.id,
      section: "cakes" as const,
      sectionLabel: "Cakes",
      nameAr: cake.name.ar,
      nameEn: cake.name.en,
      price: cake.price,
      inStock: true,
      imageCount: 1,
    })),
  ].sort((a, b) => {
    const sectionDiff = MENU_SECTION_ORDER[a.section] - MENU_SECTION_ORDER[b.section];
    if (sectionDiff !== 0) {
      return sectionDiff;
    }

    return a.nameEn.localeCompare(b.nameEn);
  });
}

// ─── Brownies ────────────────────────────────────────────────────────────────

export type BrownieProduct = {
  id: string;
  name: { ar: string; en: string };
  description?: { ar: string; en: string };
  price: number;
  images: string[];
};

export const BROWNIES_PRODUCTS: BrownieProduct[] = [
  {
    id: "box-6-brownies",
    name: { ar: "بوكس براونيز (6 قطع)", en: "Brownies Box (6 Pieces)" },
    price: 75,
    images: [box6Brownies],
  },
  {
    id: "9-brownies",
    name: { ar: "بوكس براونيز (9 قطع)", en: "Brownies Box (9 Pieces)" },
    price: 95,
    images: [box9Brownies],
  },
  {
    id: "birthday-decore-brownies",
    name: { ar: "براونيز بتزيين عيد ميلاد", en: "Birthday Decorated Brownies" },
    price: 170,
    images: [birthdayDecoreBrownies],
  },
  {
    id: "cheesecake-brownies",
    name: { ar: "تشيز كيك براونيز", en: "Cheesecake Brownies" },
    price: 200,
    images: [cheseCakeBrownies1, cheseCakeBrownies2],
  },
  {
    id: "red-velvet-white-chocolate-brownies",
    name: { ar: "براونيز ريد فيلفت وشوكولاتة بيضاء", en: "Red Velvet & White Chocolate Brownies" },
    price: 180,
    images: [redVelvetBrownies],
  },
  {
    id: "brownies-filled-ganache-chocolate",
    name: { ar: "براونيز محشوة بغاناش الشوكولاتة", en: "Chocolate Ganache Filled Brownies" },
    description: {
      ar: "محشوة بـ: نوتيلا، فستق، كنافة بالفستق، كيندر، وشوكولاتة بيضاء.",
      en: "Filled with Nutella, Pistachio, Kunafa Pistachio, Kinder, and White Chocolate.",
    },
    price: 195,
    images: [browniesFilledGanache1, browniesFilledGanache2],
  },
  {
    id: "brownies-filled",
    name: { ar: "براونيز محشوة", en: "Stuffed Brownies" },
    description: {
      ar: "محشوة بـ: نوتيلا، فستق، كنافة بالفستق، كيندر، وشوكولاتة بيضاء.",
      en: "Filled with Nutella, Pistachio, Kunafa Pistachio, Kinder, and White Chocolate.",
    },
    price: 180,
    images: [browniesFilled],
  },
  {
    id: "mini-brownies-25pcs",
    name: { ar: "ميني براونيز (25 قطعة)", en: "Mini Brownies (25 Pieces)" },
    price: 150,
    images: [miniBrownies25],
  },
  {
    id: "brownies-filled-personnalise",
    name: { ar: "براونيز محشوة حسب الطلب", en: "Custom Filled Brownies" },
    price: 190,
    images: [browniesFilledPersonnalise],
  },
];
