import cookieThumb from "@/assets/cookie-thumb.jpg";
import { COOKIES, type Cookie } from "@/data/menu";

export type CookieSection = Cookie["category"];

export type CookieFormInput = {
  id: string;
  category: CookieSection;
  nameAr: string;
  nameEn: string;
  pricePerPiece: number;
  imageUrl?: string;
  inStock: boolean;
};

const sortCookies = (cookies: Cookie[]) =>
  [...cookies].sort((a, b) => {
    if (a.category !== b.category) {
      return a.category === "classic" ? -1 : 1;
    }
    return a.name.en.localeCompare(b.name.en);
  });

let cookieCache = sortCookies(COOKIES);

export const DEFAULT_COOKIE_PRODUCTS = cookieCache;

export function setCookieCache(next: Cookie[]) {
  cookieCache = sortCookies(next);
}

export function getCookieProducts() {
  return cookieCache;
}

export function classicCookies() {
  return cookieCache.filter((cookie) => cookie.category === "classic");
}

export function specialCookies() {
  return cookieCache.filter((cookie) => cookie.category === "special");
}

export function getCookie(id: string) {
  return cookieCache.find((cookie) => cookie.id === id);
}

export function getCookieName(cookie: Cookie | undefined, locale: "ar" | "en") {
  return cookie ? cookie.name[locale] : "";
}

export function normalizeCookieInput(input: CookieFormInput): Cookie {
  return {
    id: input.id.trim(),
    category: input.category,
    name: {
      ar: input.nameAr.trim(),
      en: input.nameEn.trim(),
    },
    pricePerPiece: input.pricePerPiece,
    imageUrl: input.imageUrl?.trim() || undefined,
    inStock: input.inStock,
  };
}

export function mergeWithDefaultCookie(cookie: Partial<Cookie> & { id: string }): Cookie {
  const fallback = DEFAULT_COOKIE_PRODUCTS.find((item) => item.id === cookie.id);
  const imageUrl = cookie.imageUrl?.trim() || fallback?.imageUrl || cookieThumb;

  return {
    id: cookie.id,
    name: cookie.name ?? fallback?.name ?? { ar: cookie.id, en: cookie.id },
    pricePerPiece: cookie.pricePerPiece ?? fallback?.pricePerPiece ?? 0,
    category: cookie.category ?? fallback?.category ?? "classic",
    imageUrl,
    inStock: cookie.inStock ?? fallback?.inStock ?? true,
  };
}

export function mergeCookieCollections(remoteCookies: Array<Partial<Cookie> & { id: string }>) {
  const remoteById = new Map(remoteCookies.map((cookie) => [cookie.id, cookie]));
  const defaultIds = new Set(DEFAULT_COOKIE_PRODUCTS.map((cookie) => cookie.id));

  const mergedDefaults = DEFAULT_COOKIE_PRODUCTS.map((defaultCookie) =>
    mergeWithDefaultCookie({
      ...defaultCookie,
      ...remoteById.get(defaultCookie.id),
      id: defaultCookie.id,
    }),
  );

  const extraRemoteCookies = remoteCookies
    .filter((cookie) => !defaultIds.has(cookie.id))
    .map((cookie) => mergeWithDefaultCookie(cookie));

  return [...mergedDefaults, ...extraRemoteCookies].sort((a, b) => {
    if (a.category !== b.category) {
      return a.category === "classic" ? -1 : 1;
    }

    return a.name.en.localeCompare(b.name.en);
  });
}

export function cookieToFormInput(cookie: Cookie): CookieFormInput {
  return {
    id: cookie.id,
    category: cookie.category,
    nameAr: cookie.name.ar,
    nameEn: cookie.name.en,
    pricePerPiece: cookie.pricePerPiece,
    imageUrl: cookie.imageUrl,
    inStock: cookie.inStock,
  };
}
