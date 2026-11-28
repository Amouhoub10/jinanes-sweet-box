import { useMemo } from "react";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { useProducts } from "@/context/ProductsContext";
import { CookieCard } from "./CookieCard";

export function ALaCarte() {
  const { items, setItemQuantity } = useCart();
  const { isArabic } = useLanguage();
  const { products } = useProducts();

  const classicCookies = useMemo(
    () => products.filter((c) => c.category === "classic"),
    [products],
  );
  const specialCookies = useMemo(
    () => products.filter((c) => c.category === "special"),
    [products],
  );

  const qtyOf = (id: string) => items.find((i) => i.cookieId === id)?.quantity ?? 0;

  return (
    <section id="a-la-carte" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-left">
          <span className="inline-flex items-center rounded-full border border-dashed border-primary/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {isArabic ? "بدون علبة، بدون قيود" : "No box, no limits"}
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
            {isArabic ? "كوكيز بالقطعة" : "Cookies by piece"}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            {isArabic
              ? "جميع نكهاتنا متاحة للطلب بالقطعة وبأي كمية ترغبين بها — كلاسيك وخاص."
              : "All our flavors are available individually, in any quantity — classic and special."}
          </p>
        </div>

        {/* Classic Cookies */}
        <div className="mt-10">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {isArabic ? "كوكيز كلاسيك" : "Classic Cookies"}
          </p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
            {classicCookies.map((cookie) => (
              <CookieCard
                key={cookie.id}
                cookie={cookie}
                quantity={qtyOf(cookie.id)}
                onIncrement={() => setItemQuantity(cookie.id, qtyOf(cookie.id) + 1)}
                onDecrement={() => setItemQuantity(cookie.id, qtyOf(cookie.id) - 1)}
              />
            ))}
          </div>
        </div>

        {/* Special Cookies */}
        <div className="mt-12">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {isArabic ? "كوكيز خاصة" : "Special Cookies"}
          </p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
            {specialCookies.map((cookie) => (
              <CookieCard
                key={cookie.id}
                cookie={cookie}
                quantity={qtyOf(cookie.id)}
                onIncrement={() => setItemQuantity(cookie.id, qtyOf(cookie.id) + 1)}
                onDecrement={() => setItemQuantity(cookie.id, qtyOf(cookie.id) - 1)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
