import { useState } from "react";
import { ShoppingCart, Check, ChevronRight, X } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useCatalogProducts } from "@/context/CatalogProductsContext";
import { useLanguage } from "@/context/LanguageContext";
import { BrookiesSection } from "./BrookiesSection";
import {
  COOKIE_CAKE_SIZES,
  COOKIE_CAKE_OPTIONS,
  COOKIE_CAKE_IMAGES,
  CAKE_SLICES,
  CAKES,
  type CookieCakeSize,
  type CakeSlice,
  type Cake,
} from "@/data/menu";
import { catalogProductToCake, catalogProductToCakeSlice } from "@/lib/catalog-products";
import {
  useMenuOverrides,
  type LiveCookieCakeSize,
  type LiveCakeSlice,
  type LiveCake,
} from "@/context/MenuOverridesContext";
import { Stepper } from "./Stepper";

// ─── Cookie Cake Modal ────────────────────────────────────────────────────────

const DEFAULT_OPTION: CookieCakeOption = COOKIE_CAKE_OPTIONS[0] ?? {
  id: "none",
  name: { ar: "بدون إضافة", en: "No extra" },
  extra: 0,
};

function CookieCakeModal({
  open,
  onClose,
  sizes,
}: {
  open: boolean;
  onClose: () => void;
  sizes: LiveCookieCakeSize[];
}) {
  const { addCookieCake, openCart } = useCart();
  const { isArabic, locale } = useLanguage();
  const [selectedSize, setSelectedSize] = useState<LiveCookieCakeSize | null>(null);
  const [selectedOption, setSelectedOption] = useState<CookieCakeOption>(DEFAULT_OPTION);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const unitPrice = selectedSize ? selectedSize.basePrice + selectedOption.extra : 0;

  const handleAdd = () => {
    if (!selectedSize) return;
    addCookieCake(selectedSize, selectedOption, qty);
    setAdded(true);
    toast.success(
      isArabic
        ? `تمت إضافة Cookie Cake ${selectedSize.name.ar} إلى السلة.`
        : `Cookie Cake (${selectedSize.name.en}) added to cart.`,
    );
    setTimeout(() => {
      setAdded(false);
      setSelectedSize(null);
      setSelectedOption(DEFAULT_OPTION);
      setQty(1);
      onClose();
      openCart();
    }, 700);
  };

  const handleClose = () => {
    setSelectedSize(null);
    setSelectedOption(DEFAULT_OPTION);
    setQty(1);
    setAdded(false);
    onClose();
  };

  if (!open) return null;

  return (
    <>
      <div
        onClick={handleClose}
        className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm"
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isArabic ? "تخصيص Cookie Cake" : "Customize Cookie Cake"}
        className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-lg rounded-t-3xl bg-background shadow-warm sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-3xl"
      >
        {/* Mobile handle */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="h-1 w-12 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-base font-bold text-foreground">
              {isArabic ? "خصّصي Cookie Cake" : "Customize Cookie Cake"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isArabic ? "اختاري الحجم والإضافة" : "Choose size and extra"}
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

        <div className="p-5 space-y-5">
          {/* Size selection */}
          <div>
            <p className="mb-2.5 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {isArabic ? "الحجم" : "Size"}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {sizes
                .filter((s) => s.inStock)
                .map((size) => {
                  const isSelected = selectedSize?.id === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl border-2 px-4 py-4 text-center transition-all duration-200 ${
                        isSelected
                          ? "border-accent bg-accent/8 shadow-warm"
                          : "border-border bg-card hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-soft"
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-accent text-accent-foreground">
                          <Check className="size-3" />
                        </span>
                      )}
                      <span
                        className={`text-base font-bold ${isSelected ? "text-accent" : "text-foreground"}`}
                      >
                        {size.name[locale]}
                      </span>
                      <span className="text-sm font-semibold text-accent">{size.basePrice} DH</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Extra option */}
          <div>
            <p className="mb-2.5 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {isArabic ? "إضافة اختيارية (+15 DH)" : "Optional extra (+15 DH)"}
            </p>
            <div className="flex flex-col gap-2">
              {COOKIE_CAKE_OPTIONS.map((opt) => {
                const isSelected = selectedOption.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOption(opt)}
                    className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3 transition-all duration-200 ${
                      isSelected
                        ? "border-accent bg-accent/8"
                        : "border-border bg-card hover:border-accent/40"
                    }`}
                  >
                    <span
                      className={`text-sm font-semibold ${isSelected ? "text-accent" : "text-foreground"}`}
                    >
                      {opt.name[locale]}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">
                      {opt.extra > 0 ? `+${opt.extra} DH` : isArabic ? "مجانًا" : "Free"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + CTA */}
          {selectedSize && (
            <div className="border-t border-border pt-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">
                  {isArabic ? "الكمية" : "Quantity"}
                </span>
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-secondary px-1 py-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label={isArabic ? "تقليل" : "Decrease"}
                    className="flex size-8 items-center justify-center rounded-xl bg-card text-foreground transition-colors hover:bg-muted disabled:opacity-40"
                    disabled={qty <= 1}
                  >
                    −
                  </button>
                  <span className="w-5 text-center font-display text-base font-bold text-foreground">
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
                disabled={added}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02] disabled:opacity-80 disabled:hover:scale-100"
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
                      ? `أضيفي إلى السلة — ${qty * unitPrice} DH`
                      : `Add to cart — ${qty * unitPrice} DH`}
                  </>
                )}
              </button>
            </div>
          )}

          {!selectedSize && (
            <p className="text-center text-sm text-muted-foreground">
              {isArabic ? "اختاري الحجم أولاً" : "Select a size to continue"}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Cookie Cake Section ─────────────────────────────────────────────────────

function CookieCakeSection() {
  const { isArabic } = useLanguage();
  const { cookieCakeSizes } = useMenuOverrides();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  return (
    <>
      <section id="cookie-cake" className="scroll-mt-20 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          {/* Header */}
          <div className="text-left">
            <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {isArabic ? "الأكثر طلبًا" : "Most ordered"}
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
              {isArabic ? "Cookie Cake" : "Cookie Cake"}
            </h2>
            <p className="mt-3 max-w-lg text-muted-foreground">
              {isArabic
                ? "كوكيز كيك بحجمين — صغيرة أو كبيرة — مع خيار إضافة كنافة بيستاش أو بيستاش."
                : "Cookie cake in two sizes — small or big — with an optional kunafa pistach or pistache topping."}
            </p>
          </div>

          {/* Product card */}
          <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-start sm:gap-12">
            {/* Image carousel */}
            <div className="w-full sm:w-80 sm:shrink-0">
              <div className="group relative overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
                <img
                  src={COOKIE_CAKE_IMAGES[activeImg]}
                  alt={isArabic ? "Cookie Cake" : "Cookie Cake"}
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                {/* Price badges */}
                <div className="absolute bottom-3 left-3 flex flex-col gap-1.5">
                  <span className="rounded-full bg-background/90 px-3 py-1.5 backdrop-blur-sm font-display text-sm font-bold text-accent">
                    {cookieCakeSizes[0]?.name[isArabic ? "ar" : "en"]} —{" "}
                    {cookieCakeSizes[0]?.basePrice} DH
                  </span>
                  <span className="rounded-full bg-background/90 px-3 py-1.5 backdrop-blur-sm font-display text-sm font-bold text-accent">
                    {cookieCakeSizes[1]?.name[isArabic ? "ar" : "en"]} —{" "}
                    {cookieCakeSizes[1]?.basePrice} DH
                  </span>
                </div>
              </div>
              {/* Thumbnail switcher */}
              <div className="mt-3 flex gap-2">
                {COOKIE_CAKE_IMAGES.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    aria-label={`Photo ${idx + 1}`}
                    className={`overflow-hidden rounded-xl border-2 transition-all ${
                      activeImg === idx
                        ? "border-accent"
                        : "border-border opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" loading="lazy" className="h-14 w-14 object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Info + CTA */}
            <div className="flex flex-1 flex-col">
              {/* Sizes */}
              <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {isArabic ? "الأحجام" : "Sizes"}
              </p>
              <div className="mb-6 flex flex-col gap-2">
                {cookieCakeSizes.map((size) => (
                  <div
                    key={size.id}
                    className={`flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 ${!size.inStock ? "opacity-50" : ""}`}
                  >
                    <span className="text-sm font-semibold text-foreground">
                      {size.name[isArabic ? "ar" : "en"]}{" "}
                      {size.inStock ? "" : isArabic ? "(نفدت الكمية)" : "(Out of stock)"}
                    </span>
                    <span className="font-display text-base font-bold text-accent">
                      {size.basePrice} DH
                    </span>
                  </div>
                ))}
              </div>

              {/* Optional extra */}
              <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {isArabic ? "إضافات اختيارية (+15 DH)" : "Optional extras (+15 DH)"}
              </p>
              <div className="mb-8 flex flex-wrap gap-2">
                {COOKIE_CAKE_OPTIONS.filter((o) => o.extra > 0).map((opt) => (
                  <span
                    key={opt.id}
                    className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground"
                  >
                    {opt.name[isArabic ? "ar" : "en"]}
                  </span>
                ))}
              </div>

              <button
                type="button"
                id="cookie-cake-add-btn"
                onClick={() => setModalOpen(true)}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-accent px-8 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02] sm:w-auto"
              >
                {isArabic ? "اختاري الحجم" : "Choose size"}
                <ChevronRight className="size-4 opacity-70" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <CookieCakeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        sizes={cookieCakeSizes}
      />
    </>
  );
}

// ─── Cake Slices Section ──────────────────────────────────────────────────────

function CakeSlicesSection() {
  const { addCakeSlice, setCakeSliceQuantity, cakeSlices, openCart } = useCart();
  const { isArabic, locale } = useLanguage();
  const { cakeSlices: liveSlices } = useMenuOverrides();
  const { bySection } = useCatalogProducts();
  const customSlices = bySection.slices.map((product) => ({
    ...catalogProductToCakeSlice(product),
    inStock: product.inStock,
  }));
  const allSlices = [...liveSlices, ...customSlices];

  const getQtyForSlice = (sliceId: string) => {
    const line = cakeSlices.find((l) => l.slice.id === sliceId);
    return line?.quantity ?? 0;
  };

  const handleAdd = (slice: CakeSlice) => {
    addCakeSlice(slice);
    toast.success(
      isArabic ? `تمت إضافة ${slice.name.ar} إلى السلة.` : `${slice.name.en} added to cart.`,
    );
    openCart();
  };

  return (
    <section id="cake-slices" className="scroll-mt-20 bg-secondary/60 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="text-left">
          <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {isArabic ? "سلايس" : "Slices"}
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
            {isArabic ? "سلايس الكيك" : "Cake Slices"}
          </h2>
          <p className="mt-3 max-w-lg text-muted-foreground">
            {isArabic
              ? "سلايس كيك فردية محضّرة يوميًا — اختاري نكهتك المفضلة."
              : "Individually crafted cake slices, freshly made daily — pick your favorite."}
          </p>
        </div>

        {/* Slices grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {allSlices.map((slice) => {
            const qty = getQtyForSlice(slice.id);
            return (
              <div
                key={slice.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-shadow hover:shadow-warm"
              >
                {/* Image */}
                <div className="relative overflow-hidden">
                  <img
                    src={slice.image}
                    alt={slice.name[locale]}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {/* Price badge */}
                  <div className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1.5 backdrop-blur-sm">
                    <span className="font-display text-base font-bold text-accent">
                      {slice.price} DH
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-base font-bold text-foreground leading-snug">
                    {slice.name[locale]}
                  </h3>
                  <p className="mt-1.5 flex-1 text-sm text-muted-foreground leading-relaxed">
                    {slice.description[locale]}
                  </p>

                  {/* Add / Stepper */}
                  <div className="mt-5">
                    {!slice.inStock ? (
                      <button
                        disabled
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-muted px-5 py-3 font-display text-sm font-semibold text-muted-foreground"
                      >
                        {isArabic ? "نفدت الكمية" : "Out of stock"}
                      </button>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        id={`cake-slice-add-${slice.id}`}
                        onClick={() => handleAdd(slice)}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3 font-display text-sm font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02]"
                      >
                        <ShoppingCart className="size-4" />
                        {isArabic ? "أضيفي إلى السلة" : "Add to cart"}
                      </button>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-accent">
                          {qty * slice.price} DH
                        </span>
                        <Stepper
                          value={qty}
                          onIncrement={() => addCakeSlice(slice)}
                          onDecrement={() =>
                            setCakeSliceQuantity(
                              cakeSlices.find((l) => l.slice.id === slice.id)!.lineId,
                              qty - 1,
                            )
                          }
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── Cakes Section ────────────────────────────────────────────────────────────

function CakesSection() {
  const { addCake, setCakeQuantity, cakes, openCart } = useCart();
  const { isArabic, locale } = useLanguage();
  const { cakes: liveCakes } = useMenuOverrides();
  const { bySection } = useCatalogProducts();
  const customCakes = bySection.cakes.map((product) => ({
    ...catalogProductToCake(product),
    inStock: product.inStock,
  }));
  const allCakes = [...liveCakes, ...customCakes];

  const getQtyForCake = (cakeId: string) => {
    const line = cakes.find((l) => l.cake.id === cakeId);
    return line?.quantity ?? 0;
  };

  const handleAdd = (cake: Cake) => {
    addCake(cake);
    toast.success(
      isArabic ? `تمت إضافة ${cake.name.ar} إلى السلة.` : `${cake.name.en} added to cart.`,
    );
    openCart();
  };

  return (
    <section id="cakes" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="text-left">
          <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {isArabic ? "كيك كامل" : "Whole cakes"}
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
            {isArabic ? "الكيكات" : "Cakes"}
          </h2>
          <p className="mt-3 max-w-lg text-muted-foreground">
            {isArabic
              ? "كيكات كاملة للمناسبات — تواصلي معنا لأي طلب مخصص."
              : "Whole cakes for every occasion — contact us for any custom order."}
          </p>
        </div>

        {/* Cakes grid */}
        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          {allCakes.map((cake) => {
            const qty = getQtyForCake(cake.id);
            return (
              <div
                key={cake.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-shadow hover:shadow-warm"
              >
                {/* Image */}
                <div className="relative overflow-hidden">
                  <img
                    src={cake.image}
                    alt={cake.name[locale]}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {/* Badges */}
                  <div className="absolute bottom-3 left-3 flex gap-2">
                    <span className="rounded-full bg-background/90 px-3 py-1.5 backdrop-blur-sm font-display text-base font-bold text-accent">
                      {cake.price} DH
                    </span>
                    {cake.badge && (
                      <span className="rounded-full bg-accent px-3 py-1.5 font-display text-sm font-bold text-accent-foreground">
                        {cake.badge[locale]}
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-lg font-bold text-foreground leading-snug">
                    {cake.name[locale]}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground leading-relaxed">
                    {cake.description[locale]}
                  </p>

                  {/* Add / Stepper */}
                  <div className="mt-6">
                    {!cake.inStock ? (
                      <button
                        disabled
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-muted px-6 py-3.5 font-display text-sm font-semibold text-muted-foreground"
                      >
                        {isArabic ? "نفدت الكمية" : "Out of stock"}
                      </button>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        id={`cake-add-${cake.id}`}
                        onClick={() => handleAdd(cake)}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3.5 font-display text-sm font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02]"
                      >
                        <ShoppingCart className="size-4" />
                        {isArabic ? "أضيفي إلى السلة" : "Add to cart"}
                      </button>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-accent">
                          {qty * cake.price} DH
                        </span>
                        <Stepper
                          value={qty}
                          onIncrement={() => addCake(cake)}
                          onDecrement={() =>
                            setCakeQuantity(
                              cakes.find((l) => l.cake.id === cake.id)!.lineId,
                              qty - 1,
                            )
                          }
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── Exported composite ───────────────────────────────────────────────────────

export function OthersSection() {
  return (
    <>
      <CookieCakeSection />
      <BrookiesSection />
      <CakeSlicesSection />
      <CakesSection />
    </>
  );
}
