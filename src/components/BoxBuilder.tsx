import { useMemo, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { type BoxOption } from "@/data/menu";
import { useMenuOverrides } from "@/context/MenuOverridesContext";
import { useProducts } from "@/context/ProductsContext";
import { CookieCard } from "./CookieCard";

const MAX_PER_FLAVOR = 2;

export function BoxBuilder() {
  const { addBox, openCart } = useCart();
  const { isArabic } = useLanguage();
  const { cookieBoxOptions } = useMenuOverrides();
  const { products } = useProducts();
  const [selected, setSelected] = useState<BoxOption | null>(null);
  const [contents, setContents] = useState<Record<string, number>>({});
  const cookies = useMemo(
    () => products.filter((cookie) => cookie.inStock),
    [products],
  );

  const totalPieces = Object.values(contents).reduce((s, n) => s + n, 0);
  const max = selected?.pieces ?? 0;
  const maxSpecial = selected?.pieces === 12 ? 2 : selected ? 1 : 0;
  const specialPieces = cookies
    .filter((cookie) => cookie.category === "special")
    .reduce((sum, cookie) => sum + (contents[cookie.id] ?? 0), 0);
  const isFull = selected != null && totalPieces === max;
  const progress = max ? Math.min(100, (totalPieces / max) * 100) : 0;

  const chooseBox = (box: BoxOption) => {
    setSelected(box);
    setContents({});
  };

  const increment = (id: string) => {
    const cookie = cookies.find((item) => item.id === id);
    if (cookie?.category === "special" && specialPieces >= maxSpecial) {
      toast(
        isArabic
          ? `يمكنك اختيار ${maxSpecial} كوكيز مميز${maxSpecial > 1 ? "ين" : "ة"} كحد أقصى في هذه العلبة.`
          : `This box allows up to ${maxSpecial} special cookie${maxSpecial > 1 ? "s" : ""}.`,
      );
      return;
    }
    if (totalPieces >= max) {
      toast(
        isArabic
          ? "العلبة ممتلئة. أزيلي كوكيز لتبدلي النكهة."
          : "Your box is full. Remove a cookie to change the mix.",
      );
      return;
    }
    if ((contents[id] ?? 0) >= MAX_PER_FLAVOR) {
      toast(
        isArabic
          ? `الحد الأقصى هو ${MAX_PER_FLAVOR} من نفس النكهة.`
          : `You can choose at most ${MAX_PER_FLAVOR} of the same flavor.`,
      );
      return;
    }
    setContents((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const decrement = (id: string) => {
    setContents((prev) => {
      const next = { ...prev };
      const q = (next[id] ?? 0) - 1;
      if (q <= 0) delete next[id];
      else next[id] = q;
      return next;
    });
  };

  const confirmBox = () => {
    if (!selected || !isFull) return;
    addBox(selected, contents);
    toast.success(
      isArabic
        ? `أضيفت علبة ${selected.pieces} قطعة إلى السلة.`
        : `${selected.pieces}-piece box added to cart.`,
    );
    setSelected(null);
    setContents({});
    openCart();
  };

  return (
    <section id="box-builder" className="scroll-mt-20 bg-secondary/60 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-left">
          <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {isArabic ? `الخطوة ${selected ? 2 : 1} من 2` : `Step ${selected ? 2 : 1} of 2`}
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
            {isArabic ? "صمّم علبة الكوكيز" : "Build your box"}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            {isArabic
              ? "اختاري حجم العلبة ثم املئيها بنكهاتك المفضلة. سعر العلبة ثابت مهما كانت التشكيلة."
              : "Choose the box size, then fill it with your favorite flavors. The box price stays fixed no matter how you mix it."}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {cookieBoxOptions.map((box) => {
            const active = selected?.id === box.id;
            return (
              <button
                key={box.id}
                type="button"
                onClick={() => chooseBox(box)}
                disabled={!box.inStock}
                className={`relative rounded-3xl border-2 bg-card p-6 text-left transition-all ${
                  !box.inStock ? "opacity-50 cursor-not-allowed" : ""
                } ${
                  active
                    ? "border-accent shadow-warm"
                    : box.inStock ? "border-border shadow-soft hover:-translate-y-0.5 hover:border-accent/50" : "border-border"
                }`}
              >
                {active && (
                  <span className="absolute right-4 top-4 flex size-7 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <Check className="size-4" />
                  </span>
                )}
                <p className="font-display text-2xl font-bold text-foreground">
                  {isArabic ? `علبة ${box.pieces} قطعة` : `Box ${box.pieces} pieces`}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isArabic
                    ? `${box.pieces} كوكيز حسب اختيارك`
                    : `${box.pieces} cookies of your choice`}
                  {!box.inStock && (
                    <span className="block mt-1 text-rose-500 font-semibold text-xs uppercase">
                      {isArabic ? "نفدت الكمية" : "Out of stock"}
                    </span>
                  )}
                </p>
                <p className="mt-2 inline-flex rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  {isArabic
                    ? `حتى ${box.pieces === 12 ? 2 : 1} كوكيز مميزة مجانًا`
                    : `Up to ${box.pieces === 12 ? 2 : 1} special cookie${box.pieces === 12 ? "s" : ""} included`}
                </p>
                <p className="mt-4 font-display text-xl font-bold text-accent">{box.price} DH</p>
              </button>
            );
          })}
        </div>

        {selected && (
          <div className="mt-10">
            <div className="sticky top-16 z-30 -mx-4 border-y border-border bg-background/95 px-4 py-3 backdrop-blur md:top-20 md:mx-0 md:rounded-2xl md:border md:shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-sm font-semibold text-foreground md:text-base">
                  {isArabic
                    ? `${totalPieces} من ${max} قطعة مختارة`
                    : `${totalPieces} / ${max} cookies selected`}
                </p>
                <button
                  type="button"
                  onClick={() => chooseBox(selected)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-accent"
                >
                  <RotateCcw className="size-3.5" />
                  {isArabic ? "إعادة الضبط" : "Reset"}
                </button>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {isArabic
                  ? `الحد الأقصى: ${MAX_PER_FLAVOR} من نفس النكهة في العلبة.`
                  : `Maximum ${MAX_PER_FLAVOR} cookies of the same flavor per box.`}
              </p>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-accent/20 bg-accent/5 px-3 py-2.5">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {isArabic ? "كوكيز مميزة" : "Special cookies"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isArabic
                      ? `اختياري — بحد أقصى ${maxSpecial} في علبة ${selected.pieces}`
                      : `Optional · up to ${maxSpecial} in a ${selected.pieces}-cookie box`}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-background px-3 py-1 text-xs font-bold text-accent">
                  {specialPieces}/{maxSpecial}
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
              {cookies.map((cookie) => (
                <CookieCard
                  key={cookie.id}
                  cookie={cookie}
                  quantity={contents[cookie.id] ?? 0}
                  onIncrement={() => increment(cookie.id)}
                  onDecrement={() => decrement(cookie.id)}
                  disabledIncrement={
                    totalPieces >= max ||
                    (contents[cookie.id] ?? 0) >= MAX_PER_FLAVOR ||
                    (cookie.category === "special" && specialPieces >= maxSpecial)
                  }
                  showPrice={false}
                  badge={cookie.category === "special" ? (isArabic ? "مميز" : "Special") : undefined}
                />
              ))}
            </div>

            <div className="sticky bottom-0 z-30 -mx-4 mt-6 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:mx-0 md:rounded-2xl md:border">
              <button
                type="button"
                onClick={confirmBox}
                disabled={!isFull}
                className="w-full rounded-2xl bg-accent px-6 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none disabled:hover:scale-100"
              >
                {isFull
                  ? isArabic
                    ? `أضيفي العلبة إلى السلة — ${selected.price} DH`
                    : `Add box to cart — ${selected.price} DH`
                  : isArabic
                    ? `تبقى ${max - totalPieces} قطعة${max - totalPieces > 1 ? "ات" : ""}`
                    : `${max - totalPieces} cookie${max - totalPieces > 1 ? "s" : ""} left`}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
