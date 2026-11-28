import { useState } from "react";
import { X, ShoppingCart, Check, ChevronRight, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  COOKIE_BITE_FLAVORS,
  COOKIE_BITE_SAUCES,
  COOKIE_BITES_IMAGE,
  type CookieBiteFlavor,
  type CookieBiteSauce,
} from "@/data/menu";
import { useMenuOverrides, type LiveCookieBite } from "@/context/MenuOverridesContext";

type PackMode = "trio" | "single" | "duo";

function CookieBitesModal({
  open,
  onClose,
  cookieBite,
}: {
  open: boolean;
  onClose: () => void;
  cookieBite: LiveCookieBite;
}) {
  const { addCookieBites, openCart } = useCart();
  const { isArabic, locale } = useLanguage();

  const [packMode, setPackMode] = useState<PackMode>("trio");
  const [singleFlavorId, setSingleFlavorId] = useState<string>("classic");
  const [duoFlavorIds, setDuoFlavorIds] = useState<string[]>(["cacao", "classic"]);
  const [sauceId, setSauceId] = useState<string>("chocolat-belge");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const toggleDuoFlavor = (flavorId: string) => {
    if (duoFlavorIds.includes(flavorId)) {
      if (duoFlavorIds.length > 1) {
        setDuoFlavorIds(duoFlavorIds.filter((id) => id !== flavorId));
      }
    } else {
      if (duoFlavorIds.length < 2) {
        setDuoFlavorIds([...duoFlavorIds, flavorId]);
      } else {
        // Replace second flavor
        setDuoFlavorIds([duoFlavorIds[0], flavorId]);
      }
    }
  };

  const getMixDescription = (): { ar: string; en: string } | null => {
    if (packMode === "trio") {
      return {
        ar: "10 كاكاو ، 10 كلاسيك ، 10 ريد فيلفت",
        en: "10 Cacao, 10 Classic, 10 Red Velvet",
      };
    }
    if (packMode === "single") {
      const flavor = COOKIE_BITE_FLAVORS.find((f) => f.id === singleFlavorId);
      if (!flavor) return null;
      return {
        ar: `30 ${flavor.name.ar}`,
        en: `30 ${flavor.name.en}`,
      };
    }
    if (packMode === "duo") {
      if (duoFlavorIds.length !== 2) return null;
      const f1 = COOKIE_BITE_FLAVORS.find((f) => f.id === duoFlavorIds[0]);
      const f2 = COOKIE_BITE_FLAVORS.find((f) => f.id === duoFlavorIds[1]);
      if (!f1 || !f2) return null;
      return {
        ar: `15 ${f1.name.ar} + 15 ${f2.name.ar}`,
        en: `15 ${f1.name.en} + 15 ${f2.name.en}`,
      };
    }
    return null;
  };

  const selectedSauce = COOKIE_BITE_SAUCES.find((s) => s.id === sauceId);

  const isFormValid = Boolean(getMixDescription() && selectedSauce);

  const handleAdd = () => {
    const mixDesc = getMixDescription();
    if (!mixDesc || !selectedSauce) return;

    addCookieBites(mixDesc, selectedSauce.name, cookieBite.price, qty);
    setAdded(true);
    toast.success(
      isArabic
        ? `تم إضافته إلى السلة (${qty} باك كوكيز بايتس).`
        : `${qty} Cookie Bites pack added to cart.`,
    );

    setTimeout(() => {
      setAdded(false);
      onClose();
      openCart();
    }, 700);
  };

  const handleClose = () => {
    setAdded(false);
    onClose();
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
      />

      {/* Modal panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isArabic ? "تخصيص كوكيز بايتس" : "Customize Cookie Bites"}
        className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-h-[90vh] max-w-xl overflow-y-auto rounded-t-3xl bg-background shadow-warm sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-3xl"
      >
        {/* Handle bar (mobile) */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="h-1 w-12 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/95 px-5 py-4 backdrop-blur-sm">
          <div>
            <h2 className="font-display text-base font-bold text-foreground sm:text-lg">
              {isArabic ? "اختر تشكيلة الباك" : "Choose your pack mix"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isArabic
                ? `${cookieBite.qty} قطعة / ${cookieBite.price} DH`
                : `${cookieBite.qty} pcs / ${cookieBite.price} DH`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={isArabic ? "إغلاق" : "Close"}
            className="flex size-8 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-6 p-5">
          {/* Step 1: Pack Mode */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {isArabic ? "1. طريقة تشكيل الباك (30 قطعة)" : "1. Pack configuration (30 pieces)"}
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {/* Option A: Trio */}
              <button
                type="button"
                onClick={() => setPackMode("trio")}
                className={`relative flex flex-col items-start justify-between rounded-2xl border-2 p-3.5 text-left transition-all ${
                  packMode === "trio"
                    ? "border-accent bg-accent/8 shadow-soft"
                    : "border-border bg-card hover:border-accent/40"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-xs font-semibold text-accent">10 + 10 + 10</span>
                  {packMode === "trio" && (
                    <span className="flex size-4 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Check className="size-2.5" />
                    </span>
                  )}
                </div>
                <span className="mt-2 text-sm font-bold text-foreground">
                  {isArabic ? "3 نكهات (مشكّل)" : "3 Flavors (Trio)"}
                </span>
                <span className="mt-0.5 text-[11px] text-muted-foreground">
                  {isArabic
                    ? "10 كاكاو، 10 كلاسيك، 10 ريد فيلفت"
                    : "10 Cacao, 10 Classic, 10 Red Velvet"}
                </span>
              </button>

              {/* Option B: Single */}
              <button
                type="button"
                onClick={() => setPackMode("single")}
                className={`relative flex flex-col items-start justify-between rounded-2xl border-2 p-3.5 text-left transition-all ${
                  packMode === "single"
                    ? "border-accent bg-accent/8 shadow-soft"
                    : "border-border bg-card hover:border-accent/40"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-xs font-semibold text-accent">30</span>
                  {packMode === "single" && (
                    <span className="flex size-4 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Check className="size-2.5" />
                    </span>
                  )}
                </div>
                <span className="mt-2 text-sm font-bold text-foreground">
                  {isArabic ? "نكهة واحدة" : "1 Single Flavor"}
                </span>
                <span className="mt-0.5 text-[11px] text-muted-foreground">
                  {isArabic ? "30 قطعة من نكهتك المفضلة" : "30 pcs of 1 flavor"}
                </span>
              </button>

              {/* Option C: Duo */}
              <button
                type="button"
                onClick={() => setPackMode("duo")}
                className={`relative flex flex-col items-start justify-between rounded-2xl border-2 p-3.5 text-left transition-all ${
                  packMode === "duo"
                    ? "border-accent bg-accent/8 shadow-soft"
                    : "border-border bg-card hover:border-accent/40"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-xs font-semibold text-accent">15 + 15</span>
                  {packMode === "duo" && (
                    <span className="flex size-4 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Check className="size-2.5" />
                    </span>
                  )}
                </div>
                <span className="mt-2 text-sm font-bold text-foreground">
                  {isArabic ? "نكهتان" : "2 Flavors Mix"}
                </span>
                <span className="mt-0.5 text-[11px] text-muted-foreground">
                  {isArabic ? "15 و 15 لـ نكهتين من اختيارك" : "15 & 15 for 2 flavors"}
                </span>
              </button>
            </div>
          </div>

          {/* Sub-selection for Single Flavor */}
          {packMode === "single" && (
            <div className="rounded-2xl border border-accent/20 bg-accent/5 p-4">
              <span className="mb-2 block text-xs font-semibold text-foreground">
                {isArabic ? "اختر النكهة (30 قطعة):" : "Select flavor (30 pcs):"}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {COOKIE_BITE_FLAVORS.map((flavor) => {
                  const selected = singleFlavorId === flavor.id;
                  return (
                    <button
                      key={flavor.id}
                      type="button"
                      onClick={() => setSingleFlavorId(flavor.id)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                        selected
                          ? "border-accent bg-accent text-accent-foreground shadow-sm"
                          : "border-border bg-card text-foreground hover:border-accent/50"
                      }`}
                    >
                      {flavor.name[locale]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sub-selection for Duo Flavors */}
          {packMode === "duo" && (
            <div className="rounded-2xl border border-accent/20 bg-accent/5 p-4">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-foreground">
                <span>
                  {isArabic ? "اختر نكهتين (15 لكل منهما):" : "Select 2 flavors (15 each):"}
                </span>
                <span className="text-accent">{duoFlavorIds.length} / 2</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {COOKIE_BITE_FLAVORS.map((flavor) => {
                  const selected = duoFlavorIds.includes(flavor.id);
                  return (
                    <button
                      key={flavor.id}
                      type="button"
                      onClick={() => toggleDuoFlavor(flavor.id)}
                      className={`relative flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                        selected
                          ? "border-accent bg-accent text-accent-foreground shadow-sm"
                          : "border-border bg-card text-foreground hover:border-accent/50"
                      }`}
                    >
                      {flavor.name[locale]}
                    </button>
                  );
                })}
              </div>
              {duoFlavorIds.length !== 2 && (
                <p className="mt-2 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                  {isArabic ? "يرجى اختيار نكهتين بالضبط." : "Please select exactly 2 flavors."}
                </p>
              )}
            </div>
          )}

          {/* Step 2: Sauce Selection */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {isArabic ? "2. اختر الصوص" : "2. Choose your sauce"}
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {COOKIE_BITE_SAUCES.map((sauce) => {
                const selected = sauceId === sauce.id;
                return (
                  <button
                    key={sauce.id}
                    type="button"
                    onClick={() => setSauceId(sauce.id)}
                    className={`relative flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                      selected
                        ? "border-accent bg-accent/8 shadow-soft"
                        : "border-border bg-card hover:border-accent/40"
                    }`}
                  >
                    <span className="text-xs font-bold text-foreground">{sauce.name[locale]}</span>
                    {selected && (
                      <span className="flex size-4 items-center justify-center rounded-full bg-accent text-accent-foreground">
                        <Check className="size-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quantity + Confirm */}
        <div className="sticky bottom-0 border-t border-border bg-background p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">
              {isArabic ? "عدد الباك" : "Quantity"}
            </span>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-secondary px-2 py-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label={isArabic ? "تقليل" : "Decrease"}
                className="flex size-8 items-center justify-center rounded-xl bg-card text-foreground transition-colors hover:bg-muted disabled:opacity-40"
                disabled={qty <= 1}
              >
                −
              </button>
              <span className="w-6 text-center font-display text-base font-bold text-foreground">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label={isArabic ? "زيادة" : "Increase"}
                className="flex size-8 items-center justify-center rounded-xl bg-card text-foreground transition-colors hover:bg-muted"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!isFormValid || added}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
          >
            {added ? (
              <>
                <Check className="size-5" />
                {isArabic ? "تمت الإضافة!" : "Added!"}
              </>
            ) : (
              <>
                <ShoppingCart className="size-5" />
                {isArabic
                  ? `إضافة إلى السلة — ${qty * cookieBite.price} DH`
                  : `Add to cart — ${qty * cookieBite.price} DH`}
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Cookie Bites Section Component ─────────────────────────────────────────

export function CookieBitesSection() {
  const { isArabic } = useLanguage();
  const { cookieBite } = useMenuOverrides();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section id="cookie-bites" className="scroll-mt-20 bg-card/60 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          {/* Header */}
          <div className="text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              <Sparkles className="size-3.5" />
              {isArabic ? "اكتشف" : "check out"}
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
              {isArabic ? "كوكيز بايتس" : "Cookie Bites"}
            </h2>
            <p className="mt-3 max-w-lg text-muted-foreground">
              {isArabic
                ? "باك كوكيز بايتس الشهية يحتوي على 30 قطعة صغيرة ولذيذة مع اختيارك من النكهات والصوص المفضلة."
                : "Delicious Cookie Bites pack with 30 mini bite-sized cookies and your choice of custom flavors and rich sauce."}
            </p>
          </div>

          {/* Card */}
          <div className="mt-10 flex flex-col gap-8 rounded-3xl border border-border bg-background p-6 shadow-soft sm:flex-row sm:items-center sm:gap-10 md:p-8">
            {/* Image */}
            <div className="group relative w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-card shadow-soft sm:w-80 sm:shrink-0">
              <img
                src={COOKIE_BITES_IMAGE}
                alt={isArabic ? "كوكيز بايتس" : "Cookie Bites"}
                width={512}
                height={512}
                className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              {/* Badge */}
              <div className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3.5 py-1.5 backdrop-blur-sm shadow-soft">
                <span className="font-display text-base font-bold text-accent">
                  {cookieBite.price} DH
                </span>
                <span className="ml-1.5 text-xs font-medium text-muted-foreground">
                  / {cookieBite.qty} {isArabic ? "قطعة" : "pcs"}
                </span>
              </div>
            </div>

            {/* Info & Options */}
            <div className="flex flex-1 flex-col justify-center">
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                    {isArabic
                      ? `باك كوكيز بايتس (${cookieBite.qty} قطعة)`
                      : `Cookie Bites Pack (${cookieBite.qty} Pcs)`}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {isArabic
                      ? `احصل على ${cookieBite.qty} قطعة كوكيز بايتس مقرمشة مع الصوص الخاص بك مقابل ${cookieBite.price} درهم فقط.`
                      : `Get ${cookieBite.qty} crisp bite-sized cookies paired with your favorite sauce for only ${cookieBite.price} DH.`}
                  </p>
                </div>

                {/* Features Pill list */}
                <div className="space-y-3 pt-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                      {isArabic ? "خيارات التشكيل المتاحة:" : "Available pack options:"}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">
                        {isArabic
                          ? "10 كاكاو + 10 كلاسيك + 10 ريد فيلفت"
                          : "10 Cacao + 10 Classic + 10 Red Velvet"}
                      </span>
                      <span className="rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">
                        {isArabic ? "30 قطعة نكهة واحدة" : "30 pcs 1 flavor"}
                      </span>
                      <span className="rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">
                        {isArabic ? "15 و 15 لنكهتين" : "15 & 15 for 2 flavors"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                      {isArabic ? "الصوص المتاح:" : "Available sauce:"}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {COOKIE_BITE_SAUCES.map((sauce) => (
                        <span
                          key={sauce.id}
                          className="rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent"
                        >
                          {sauce.name[isArabic ? "ar" : "en"]}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-8">
                <button
                  type="button"
                  id="cookie-bites-add-btn"
                  onClick={() => setModalOpen(true)}
                  disabled={!cookieBite.inStock}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-accent px-8 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02] sm:w-auto disabled:opacity-50 disabled:hover:scale-100"
                >
                  {isArabic
                    ? cookieBite.inStock
                      ? "صمّم الباك الخاص بك"
                      : "نفدت الكمية"
                    : cookieBite.inStock
                      ? "Customize your pack"
                      : "Out of stock"}
                  {cookieBite.inStock && <ChevronRight className="size-4 opacity-70" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CookieBitesModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        cookieBite={cookieBite}
      />
    </>
  );
}
