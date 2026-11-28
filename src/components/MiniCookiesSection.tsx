import { useState, useEffect, useCallback } from "react";
import { X, ShoppingCart, Check, ChevronRight, ChevronLeft } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  MINI_COOKIE_FLAVORS,
  MINI_COOKIE_TIERS,
  MINI_COOKIES_IMAGES,
  type MiniCookieFlavor,
} from "@/data/menu";
import { useMenuOverrides, type LiveMiniCookieTier } from "@/context/MenuOverridesContext";

// ─── Image Carousel ───────────────────────────────────────────────────────────

function ImageCarousel() {
  const [current, setCurrent] = useState(0);
  const total = MINI_COOKIES_IMAGES.length;

  const prev = useCallback(() => setCurrent((c) => (c - 1 + total) % total), [total]);
  const next = useCallback(() => setCurrent((c) => (c + 1) % total), [total]);

  // Auto-advance every 4 s
  useEffect(() => {
    const id = setInterval(next, 4000);
    return () => clearInterval(id);
  }, [next]);

  return (
    <div className="group relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card shadow-soft sm:w-72 sm:shrink-0">
      {/* Images */}
      <div className="relative aspect-square w-full overflow-hidden">
        {MINI_COOKIES_IMAGES.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={`Mini Cookies ${i + 1}`}
            width={512}
            height={512}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              i === current ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>

      {/* Prev / Next controls */}
      <button
        type="button"
        aria-label="Previous image"
        onClick={prev}
        className="absolute left-2 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 transition-opacity backdrop-blur-sm group-hover:opacity-100 hover:bg-background"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Next image"
        onClick={next}
        className="absolute right-2 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 transition-opacity backdrop-blur-sm group-hover:opacity-100 hover:bg-background"
      >
        <ChevronRight className="size-4" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
        {MINI_COOKIES_IMAGES.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to image ${i + 1}`}
            onClick={() => setCurrent(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === current ? "w-4 bg-accent" : "w-1.5 bg-background/70"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Flavor + Tier Modal ──────────────────────────────────────────────────────

function MiniCookieModal({
  open,
  onClose,
  tiers,
}: {
  open: boolean;
  onClose: () => void;
  tiers: LiveMiniCookieTier[];
}) {
  const { addMiniCookies, openCart } = useCart();
  const { isArabic, locale } = useLanguage();

  const [chosenTier, setChosenTier] = useState<LiveMiniCookieTier>(tiers[0]);
  const [selectedFlavors, setSelectedFlavors] = useState<MiniCookieFlavor[]>([]);
  const [added, setAdded] = useState(false);

  // If the available tiers list changes (e.g. one goes out of stock),
  // re-initialise chosenTier to the first available one.
  useEffect(() => {
    if (tiers.length === 0) return;
    setChosenTier(tiers[0]);
    setSelectedFlavors([]);
  }, [tiers]);

  // Reset selected flavors if tier changes
  const handleTierSelect = (tier: LiveMiniCookieTier) => {
    setChosenTier(tier);
    setSelectedFlavors((prev) => prev.slice(0, tier.flavorCount));
  };

  const toggleFlavor = (flavor: MiniCookieFlavor) => {
    setSelectedFlavors((prev) => {
      const exists = prev.some((f) => f.id === flavor.id);
      if (exists) {
        return prev.filter((f) => f.id !== flavor.id);
      }
      if (prev.length >= chosenTier.flavorCount) {
        toast.info(
          isArabic
            ? `يمكنك اختيار ${chosenTier.flavorCount} نكهات فقط لهذه العلبة`
            : `You can select up to ${chosenTier.flavorCount} flavors for this pack`,
        );
        return prev;
      }
      return [...prev, flavor];
    });
  };

  const isComplete = selectedFlavors.length === chosenTier.flavorCount;

  const handleAdd = () => {
    if (!isComplete) return;
    addMiniCookies(selectedFlavors, chosenTier.id, chosenTier.qty, chosenTier.price);
    setAdded(true);
    toast.success(
      isArabic
        ? `تمت الإضافة: علبة ميني كوكيز (${chosenTier.qty} قطعة) — ${chosenTier.price} DH`
        : `Added: Mini Cookies pack (${chosenTier.qty} pcs) — ${chosenTier.price} DH`,
    );
    setTimeout(() => {
      setAdded(false);
      setSelectedFlavors([]);
      onClose();
      openCart();
    }, 700);
  };

  const handleClose = () => {
    setSelectedFlavors([]);
    setAdded(false);
    onClose();
  };

  if (!open) return null;
  // Guard: if all tiers are out of stock and modal somehow opens, close immediately
  if (tiers.length === 0) return null;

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
        aria-label={isArabic ? "تخصيص علبة الميني كوكيز" : "Customize your Mini Cookies pack"}
        className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-lg rounded-t-3xl bg-background shadow-warm sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-3xl"
      >
        {/* Handle bar (mobile) */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="h-1 w-12 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-base font-bold text-foreground">
              {isArabic ? "اختاري النكهات والعلبة" : "Choose flavors & pack size"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isArabic
                ? `${chosenTier.qty} قطعة (${chosenTier.flavorCount} نكهات، ${chosenTier.cookiesPerFlavor} قطع لكل نكهة)`
                : `${chosenTier.qty} pieces (${chosenTier.flavorCount} flavors, ${chosenTier.cookiesPerFlavor} cookies each)`}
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

        <div className="overflow-y-auto" style={{ maxHeight: "70vh" }}>
          {/* Step 1 — Tier picker */}
          <div className="px-5 pt-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {isArabic ? "1. اختاري حجم العلبة" : "1. Choose Pack Size"}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {tiers.map((tier) => {
                const isSelected = chosenTier.id === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => handleTierSelect(tier)}
                    className={`relative flex flex-col items-center gap-1 rounded-2xl border-2 px-4 py-3.5 text-center transition-all duration-200 ${
                      isSelected
                        ? "border-accent bg-accent/8 shadow-warm"
                        : "border-border bg-card hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-soft"
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute right-2 top-2 flex size-4 items-center justify-center rounded-full bg-accent text-accent-foreground">
                        <Check className="size-2.5" />
                      </span>
                    )}
                    <span
                      className={`font-display text-xl font-bold ${isSelected ? "text-accent" : "text-foreground"}`}
                    >
                      {tier.qty} {isArabic ? "قطعة" : "pieces"}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {isArabic ? `${tier.flavorCount} نكهات` : `${tier.flavorCount} flavors`}
                    </span>
                    <span
                      className={`mt-0.5 font-display text-sm font-bold ${isSelected ? "text-accent" : "text-foreground"}`}
                    >
                      {tier.price} DH
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2 — Flavor picker */}
          <div className="px-5 pt-5 pb-2">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {isArabic ? "2. اختاري النكهات" : "2. Choose Flavors"}
              </p>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isComplete ? "bg-accent/15 text-accent" : "bg-secondary text-muted-foreground"
                }`}
              >
                {selectedFlavors.length} / {chosenTier.flavorCount}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {MINI_COOKIE_FLAVORS.map((flavor) => {
                const isSelected = selectedFlavors.some((f) => f.id === flavor.id);
                return (
                  <button
                    key={flavor.id}
                    type="button"
                    onClick={() => toggleFlavor(flavor)}
                    className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-3 text-center text-sm font-semibold transition-all duration-200 ${
                      isSelected
                        ? "border-accent bg-accent/8 text-accent shadow-warm"
                        : "border-border bg-card text-foreground hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-soft"
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute right-2 top-2 flex size-4 items-center justify-center rounded-full bg-accent text-accent-foreground">
                        <Check className="size-2.5" />
                      </span>
                    )}
                    <span className="leading-tight">{flavor.name[locale]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CTA */}
          <div className="px-5 pb-6 pt-4">
            <button
              type="button"
              onClick={handleAdd}
              disabled={!isComplete || added}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
            >
              {added ? (
                <>
                  <Check className="size-5" />
                  {isArabic ? "تمت الإضافة!" : "Added!"}
                </>
              ) : isComplete ? (
                <>
                  <ShoppingCart className="size-5" />
                  {isArabic
                    ? `أضيفي إلى السلة — ${chosenTier.price} DH`
                    : `Add to cart — ${chosenTier.price} DH`}
                </>
              ) : (
                <>
                  {isArabic
                    ? `اختاري ${chosenTier.flavorCount - selectedFlavors.length} نكهات متبقية`
                    : `Select ${chosenTier.flavorCount - selectedFlavors.length} more flavor(s)`}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Mini Cookies Section ─────────────────────────────────────────────────────

export function MiniCookiesSection() {
  const { isArabic } = useLanguage();
  const { miniCookieTiers } = useMenuOverrides();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section id="mini-cookies" className="scroll-mt-20 bg-background py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          {/* Section header */}
          <div className="text-left">
            <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {isArabic ? "اكتشف" : "discover"}
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
              {isArabic ? "ميني كوكيز" : "Mini Cookies"}
            </h2>
            <p className="mt-3 max-w-lg text-muted-foreground">
              {isArabic
                ? "كوكيز صغيرة بنكهات غنية. اختاري 4 نكهات للعلبة ذات 12 قطعة أو 6 نكهات للعلبة ذات 24 قطعة."
                : "Bite-sized cookies in rich flavors. Choose 4 flavors for the 12-piece pack or 6 flavors for the 24-piece pack."}
            </p>
          </div>

          {/* Product card */}
          <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-start sm:gap-12">
            {/* Image carousel */}
            <ImageCarousel />

            {/* Info + CTA */}
            <div className="flex flex-1 flex-col">
              {/* Pricing tiers */}
              <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {isArabic ? "الخيارات المتاحة" : "Available Packs"}
              </p>
              <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {miniCookieTiers.map((tier) => (
                  <div
                    key={tier.id}
                    className={`flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-soft ${!tier.inStock ? "opacity-50" : ""}`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-xl font-bold text-foreground">
                          {tier.qty} {isArabic ? "قطعة" : "pieces"}{" "}
                          {tier.inStock ? "" : isArabic ? "(نفدت الكمية)" : "(Out of stock)"}
                        </span>
                        <span className="font-display text-lg font-semibold text-accent">
                          {tier.price} DH
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {isArabic
                          ? `${tier.flavorCount} نكهات (${tier.cookiesPerFlavor} قطع لكل نكهة)`
                          : `${tier.flavorCount} flavors (${tier.cookiesPerFlavor} cookies per flavor)`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Available flavors preview */}
              <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {isArabic ? "النكهات المتاحة" : "Available flavors"}
              </p>
              <div className="flex flex-wrap gap-2">
                {MINI_COOKIE_FLAVORS.map((flavor) => (
                  <span
                    key={flavor.id}
                    className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground shadow-soft transition-shadow hover:shadow-warm"
                  >
                    {flavor.name[isArabic ? "ar" : "en"]}
                  </span>
                ))}
              </div>

              {/* CTA */}
              <button
                type="button"
                id="mini-cookies-add-btn"
                onClick={() => setModalOpen(true)}
                disabled={miniCookieTiers.every((t) => !t.inStock)}
                className="mt-8 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-accent px-8 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02] sm:w-auto disabled:opacity-50 disabled:hover:scale-100"
              >
                {isArabic
                  ? miniCookieTiers.every((t) => !t.inStock)
                    ? "نفدت الكمية"
                    : "صمّمي علبتك"
                  : miniCookieTiers.every((t) => !t.inStock)
                    ? "Out of stock"
                    : "Customize your pack"}
                {miniCookieTiers.some((t) => t.inStock) && (
                  <ChevronRight className="size-4 opacity-70" />
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      <MiniCookieModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        tiers={miniCookieTiers.filter((t) => t.inStock)}
      />
    </>
  );
}
