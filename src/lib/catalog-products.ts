import type { BrownieProduct, Cake, CakeSlice, Cookie } from "@/data/menu";

export type CatalogSection = "cookies" | "brownies" | "slices" | "cakes";
export type CookieCategory = Cookie["category"];

export type CatalogProduct = {
  id: string;
  section: CatalogSection;
  nameAr: string;
  nameEn: string;
  price: number;
  imageUrl: string;
  inStock: boolean;
  category?: CookieCategory;
  descriptionAr?: string;
  descriptionEn?: string;
  badgeAr?: string;
  badgeEn?: string;
};

export type CatalogProductInput = Omit<CatalogProduct, "id"> & {
  id?: string;
};

const SECTION_ORDER: Record<CatalogSection, number> = {
  cookies: 0,
  brownies: 1,
  slices: 2,
  cakes: 3,
};

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function createCatalogProductId(section: CatalogSection, nameEn: string) {
  const slug = slugify(nameEn) || "product";
  const stamp = Date.now().toString(36);
  return `${section}-${slug}-${stamp}`;
}

export function normalizeCatalogProductInput(input: CatalogProductInput): CatalogProduct {
  const id = (input.id?.trim() || createCatalogProductId(input.section, input.nameEn)).trim();
  return {
    id,
    section: input.section,
    category: input.category,
    nameAr: input.nameAr.trim(),
    nameEn: input.nameEn.trim(),
    price: input.price,
    imageUrl: input.imageUrl.trim(),
    inStock: input.inStock,
    descriptionAr: input.descriptionAr?.trim() || undefined,
    descriptionEn: input.descriptionEn?.trim() || undefined,
    badgeAr: input.badgeAr?.trim() || undefined,
    badgeEn: input.badgeEn?.trim() || undefined,
  };
}

export function toFirestoreCatalogProduct(product: CatalogProduct) {
  return {
    id: product.id,
    section: product.section,
    ...(product.section === "cookies"
      ? {
          name: {
            ar: product.nameAr,
            en: product.nameEn,
          },
        }
      : {}),
    nameAr: product.nameAr,
    nameEn: product.nameEn,
    price: product.price,
    ...(product.section === "cookies" ? { pricePerPiece: product.price } : {}),
    imageUrl: product.imageUrl,
    inStock: product.inStock,
    ...(product.category ? { category: product.category } : {}),
    ...(product.descriptionAr ? { descriptionAr: product.descriptionAr } : {}),
    ...(product.descriptionEn ? { descriptionEn: product.descriptionEn } : {}),
    ...(product.badgeAr ? { badgeAr: product.badgeAr } : {}),
    ...(product.badgeEn ? { badgeEn: product.badgeEn } : {}),
  };
}

export function getCatalogSectionLabel(section: CatalogSection, locale: "ar" | "en" = "en") {
  const labels: Record<CatalogSection, { ar: string; en: string }> = {
    cookies: { ar: "كوكيز", en: "Cookies" },
    brownies: { ar: "براونيز", en: "Brownies" },
    slices: { ar: "سلايس", en: "Cake slices" },
    cakes: { ar: "كيكات", en: "Cakes" },
  };

  return labels[section][locale];
}

export function catalogProductToCookie(product: CatalogProduct): Cookie {
  return {
    id: product.id,
    category: product.category ?? "classic",
    name: {
      ar: product.nameAr,
      en: product.nameEn,
    },
    pricePerPiece: product.price,
    imageUrl: product.imageUrl,
    inStock: product.inStock,
  };
}

export function catalogProductToBrownie(product: CatalogProduct): BrownieProduct {
  return {
    id: product.id,
    name: {
      ar: product.nameAr,
      en: product.nameEn,
    },
    description:
      product.descriptionAr || product.descriptionEn
        ? {
            ar: product.descriptionAr || product.descriptionEn || product.nameAr,
            en: product.descriptionEn || product.descriptionAr || product.nameEn,
          }
        : undefined,
    price: product.price,
    images: [product.imageUrl],
  };
}

export function catalogProductToCakeSlice(product: CatalogProduct): CakeSlice {
  return {
    id: product.id,
    name: {
      ar: product.nameAr,
      en: product.nameEn,
    },
    description: {
      ar: product.descriptionAr || product.nameAr,
      en: product.descriptionEn || product.nameEn,
    },
    price: product.price,
    image: product.imageUrl,
  };
}

export function catalogProductToCake(product: CatalogProduct): Cake {
  return {
    id: product.id,
    name: {
      ar: product.nameAr,
      en: product.nameEn,
    },
    description: {
      ar: product.descriptionAr || product.nameAr,
      en: product.descriptionEn || product.nameEn,
    },
    price: product.price,
    image: product.imageUrl,
    badge:
      product.badgeAr || product.badgeEn
        ? {
            ar: product.badgeAr || product.badgeEn || "",
            en: product.badgeEn || product.badgeAr || "",
          }
        : undefined,
  };
}

export function sortCatalogProducts(products: CatalogProduct[]) {
  return [...products].sort((a, b) => {
    const sectionDiff = SECTION_ORDER[a.section] - SECTION_ORDER[b.section];
    if (sectionDiff !== 0) {
      return sectionDiff;
    }

    return a.nameEn.localeCompare(b.nameEn);
  });
}
