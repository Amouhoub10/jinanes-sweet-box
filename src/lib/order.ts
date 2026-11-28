import { WHATSAPP_NUMBER } from "@/data/menu";
import { getCookie, getCookieName } from "@/lib/products";
import type {
  BoxLine,
  ItemLine,
  ScopLine,
  CustomScoopLine,
  MiniCookieLine,
  BrookieLine,
  CookieBiteLine,
  CupCookieLine,
  CookieCakeLine,
  CakeSliceLine,
  CakeLine,
  BrownieLine,
} from "@/context/CartContext";
import type { Locale } from "@/context/LanguageContext";

export type CustomerInfo = {
  name: string;
  phone: string;
  address?: string | undefined;
  delivery: boolean;
  deliveryFee: number;
  notes?: string | undefined;
};

export function buildOrderMessage(
  boxes: BoxLine[],
  items: ItemLine[],
  scops: ScopLine[],
  customScoops: CustomScoopLine[],
  miniCookies: MiniCookieLine[],
  brookies: BrookieLine[],
  cookieBites: CookieBiteLine[],
  cupCookies: CupCookieLine[],
  cookieCakes: CookieCakeLine[],
  cakeSlices: CakeSliceLine[],
  cakes: CakeLine[],
  brownies: BrownieLine[],
  total: number,
  customer: CustomerInfo,
  locale: Locale,
): string {
  const isArabic = locale === "ar";
  const lines: string[] = [
    isArabic ? "*طلب جديد — جينان سويتس*" : "*New order — Jinane Sweets*",
    "",
  ];

  if (boxes.length) {
    lines.push(isArabic ? "*العلب*" : "*Boxes*");
    boxes.forEach((box, index) => {
      lines.push(
        isArabic
          ? `${index + 1}. علبة ${box.pieces} قطعة — ${box.price} DH`
          : `${index + 1}. Box ${box.pieces} pieces — ${box.price} DH`,
      );
      Object.entries(box.contents).forEach(([id, qty]) => {
        lines.push(`   • ${qty} × ${getCookieName(getCookie(id), locale) || id}`);
      });
    });
    lines.push("");
  }

  if (items.length) {
    lines.push(isArabic ? "*كوكيز بالقطعة*" : "*Single cookies*");
    items.forEach((item) => {
      const name = getCookieName(getCookie(item.cookieId), locale) || item.cookieId;
      lines.push(`   • ${item.quantity} × ${name} — ${item.quantity * item.unitPrice} DH`);
    });
    lines.push("");
  }

  if (scops.length) {
    lines.push(isArabic ? "*ميني سكوب*" : "*Mini Scop*");
    scops.forEach((scop) => {
      lines.push(
        `   • ${scop.quantity} × Mini Scop (${scop.flavorName[locale]}) — ${scop.quantity * scop.unitPrice} DH`,
      );
    });
    lines.push("");
  }

  if (customScoops.length) {
    lines.push(isArabic ? "*سكوپ كوكيز كلاسيك*" : "*Scoop Cookies Classic*");
    customScoops.forEach((customScoop) => {
      lines.push(
        isArabic
          ? `   • ${customScoop.quantity} × سكوپ كوكيز كلاسيك — السعر يحدد عبر واتساب`
          : `   • ${customScoop.quantity} × Scoop Cookies Classic — price confirmed on WhatsApp`,
      );
      lines.push(
        isArabic ? `     ${customScoop.description.ar}` : `     ${customScoop.description.en}`,
      );
    });
    lines.push("");
  }

  if (miniCookies.length) {
    lines.push(isArabic ? "*ميني كوكيز*" : "*Mini Cookies*");
    miniCookies.forEach((mc) => {
      const flavorNames = mc.flavors.map((f) => f.name[locale]).join(", ");
      lines.push(
        isArabic
          ? `   • علبة ميني كوكيز (${mc.qty} قطعة — ${flavorNames}) — ${mc.price} DH`
          : `   • Mini Cookies pack (${mc.qty} pcs — ${flavorNames}) — ${mc.price} DH`,
      );
    });
    lines.push("");
  }

  if (brookies.length) {
    lines.push(isArabic ? "*بروكيز*" : "*Brookies*");
    brookies.forEach((br) => {
      lines.push(
        isArabic
          ? `   • ${br.quantity} × بروكيز (${br.optionName[locale]}) — ${br.quantity * br.unitPrice} DH`
          : `   • ${br.quantity} × Brookies (${br.optionName[locale]}) — ${br.quantity * br.unitPrice} DH`,
      );
    });
    lines.push("");
  }

  if (cookieBites.length) {
    lines.push(isArabic ? "*كوكيز بايتس*" : "*Cookie Bites*");
    cookieBites.forEach((cb) => {
      lines.push(
        isArabic
          ? `   • ${cb.quantity} × Cookie Bites (30 قطعة — ${cb.mixDescription[locale]} | صوص: ${cb.sauceName[locale]}) — ${cb.quantity * cb.unitPrice} DH`
          : `   • ${cb.quantity} × Cookie Bites (30 pcs — ${cb.mixDescription[locale]} | Sauce: ${cb.sauceName[locale]}) — ${cb.quantity * cb.unitPrice} DH`,
      );
    });
    lines.push("");
  }

  if (cupCookies.length) {
    lines.push(isArabic ? "*كب كوكيز*" : "*Cup Cookies*");
    cupCookies.forEach((cc) => {
      const flavorNames = cc.flavors.map((f) => f.name[locale]).join(", ");
      const categoryName =
        cc.category === "classic"
          ? isArabic
            ? "كلاسيك"
            : "Classic"
          : isArabic
            ? "بريستيج"
            : "Prestige";
      lines.push(
        isArabic
          ? `   • علبة كب كوكيز ${categoryName} (${cc.qty} قطعة — ${flavorNames}) — ${cc.price} DH`
          : `   • Cup Cookies ${categoryName} pack (${cc.qty} pcs — ${flavorNames}) — ${cc.price} DH`,
      );
    });
    lines.push("");
  }

  if (cookieCakes.length) {
    lines.push(isArabic ? "*Cookie Cake*" : "*Cookie Cake*");
    cookieCakes.forEach((ck) => {
      const sizeName = ck.size.name[locale];
      const optName = ck.option.id !== "none" ? ` + ${ck.option.name[locale]}` : "";
      lines.push(
        isArabic
          ? `   • ${ck.quantity} × Cookie Cake ${sizeName}${optName} — ${ck.quantity * ck.unitPrice} DH`
          : `   • ${ck.quantity} × Cookie Cake ${sizeName}${optName} — ${ck.quantity * ck.unitPrice} DH`,
      );
    });
    lines.push("");
  }

  if (cakeSlices.length) {
    lines.push(isArabic ? "*سلايس الكيك*" : "*Cake Slices*");
    cakeSlices.forEach((cs) => {
      lines.push(
        `   • ${cs.quantity} × ${cs.slice.name[locale]} — ${cs.quantity * cs.unitPrice} DH`,
      );
    });
    lines.push("");
  }

  if (cakes.length) {
    lines.push(isArabic ? "*الكيكات*" : "*Cakes*");
    cakes.forEach((c) => {
      lines.push(`   • ${c.quantity} × ${c.cake.name[locale]} — ${c.quantity * c.unitPrice} DH`);
    });
    lines.push("");
  }

  if (brownies.length) {
    lines.push(isArabic ? "*براونيز*" : "*Brownies*");
    brownies.forEach((br) => {
      lines.push(
        `   • ${br.quantity} × ${br.product.name[locale]} — ${br.quantity * br.unitPrice} DH`,
      );
    });
    lines.push("");
  }

  const totalLine =
    customScoops.length > 0 && total === 0
      ? isArabic
        ? "*المجموع: يُحدد عبر واتساب*"
        : "*Total: confirmed on WhatsApp*"
      : isArabic
        ? `*المجموع: ${total} DH*`
        : `*Total: ${total} DH*`;
  lines.push(totalLine, "");
  lines.push(isArabic ? "*الزبون*" : "*Customer*");
  lines.push(`${isArabic ? "الاسم" : "Name"}: ${customer.name}`);
  lines.push(`${isArabic ? "الهاتف" : "Phone"}: ${customer.phone}`);
  lines.push(
    customer.delivery
      ? `${isArabic ? "طريقة الاستلام" : "Fulfillment"}: ${isArabic ? "توصيل" : "Delivery"}`
      : `${isArabic ? "طريقة الاستلام" : "Fulfillment"}: ${isArabic ? "استلام" : "Pickup"}`,
  );
  if (customer.delivery) {
    lines.push(`${isArabic ? "رسوم التوصيل" : "Delivery fee"}: ${customer.deliveryFee} DH`);
    lines.push(`${isArabic ? "العنوان" : "Address"}: ${customer.address ?? ""}`);
  }
  if (customer.notes?.trim())
    lines.push(`${isArabic ? "تعليمات" : "Notes"}: ${customer.notes.trim()}`);

  return lines.join("\n");
}

export function whatsappUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
