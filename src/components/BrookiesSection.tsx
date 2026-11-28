import { useState } from "react";
import { X, ShoppingCart, Check, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { useMenuOverrides, type LiveBrookie } from "@/context/MenuOverridesContext";
import { BROOKIES_IMAGE } from "@/data/menu";

// ─── Brookie Modal ────────────────────────────────────────────────────────────

function BrookieModal({
  open,
  onClose,
  brookies,
}: {
  open: boolean;
  onClose: () => void;
  brookies: LiveBrookie[];
}) {
  const { addBrookie, openCart } = useCart();
  const { isArabic, locale } = useLanguage();

  const [chosenOption, setChosenOption] = useState<LiveBrookie | null>(() => brookies[0] ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!chosenOption) return;
    addBrookie(chosenOption.id, chosenOption.name, chosenOption.price, qty);
    setAdded(true);
    toast.success(
      isArabic
        ? `تمت الإضافة: بروكيز (${chosenOption.name.ar}) × ${qty} — ${chosenOption.price * qty} DH`
        : `Added: Brookies (${chosenOption.name.en}) × ${qty} — ${chosenOption.price * qty} DH`,
    );
    setTimeout(() => {
      setAdded(false);
      setChosenOption(brookies[0] ?? null);
      setQty(1);
      onClose();
      openCart();
    }, 700);
  };

  const handleClose = () => {
    setChosenOption(brookies[0] ?? null);
    setQty(1);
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
        aria-label={isArabic ? "تخصيص طلب البروكيز" : "Customize your Brookies order"}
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
              {isArabic ? "اختاري الحشوة والكمية" : "Choose filling & quantity"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isArabic
                ? "مزج رائع بين الكوكيز والبراونيز"
                : "A delicious fusion of cookie & brownie"}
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

        <div className="p-5">
          {/* Options */}
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {isArabic ? "نوع الحشوة" : "Filling Choice"}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {brookies
              .filter((b) => b.inStock)
              .map((opt) => {
                const isSelected = chosenOption?.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setChosenOption(opt)}
                    className={`relative flex flex-col items-center justify-between gap-1 rounded-2xl border-2 p-3 text-center transition-all duration-200 ${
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
                      className={`text-sm font-semibold ${isSelected ? "text-accent" : "text-foreground"}`}
                    >
                      {opt.name[locale]}
                    </span>
                    <span
                      className={`mt-1 font-display text-sm font-bold ${isSelected ? "text-accent" : "text-muted-foreground"}`}
                    >
                      {opt.price} DH
                    </span>
                  </button>
                );
              })}
          {brookies.filter((b) => b.inStock).length === 0 && (
            <p className="col-span-3 py-4 text-center text-sm text-muted-foreground">
              {isArabic ? "جميع خيارات البروكيز نفدت حالياً." : "All Brookies options are currently out of stock."}
            </p>
          )}
          </div>

          {/* Quantity selector */}
          <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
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

          {/* CTA */}
          <div className="mt-6">
            <button
              type="button"
              onClick={handleAdd}
              disabled={added || !chosenOption}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02] disabled:opacity-60 disabled:hover:scale-100"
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
                    ? `أضيفي إلى السلة${chosenOption ? ` — ${chosenOption.price * qty} DH` : ""}`
                    : `Add to cart${chosenOption ? ` — ${chosenOption.price * qty} DH` : ""}`}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Brookies Section ─────────────────────────────────────────────────────────

export function BrookiesSection() {
  const { isArabic } = useLanguage();
  const { brookies } = useMenuOverrides();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section id="brookies" className="scroll-mt-20 bg-secondary/60 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          {/* Section header */}
          <div className="text-left">
            <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {isArabic ? "مميز" : "Special"}
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
              {isArabic ? "بروكيز" : "Brookies"}
            </h2>
            <p className="mt-3 max-w-lg text-muted-foreground">
              {isArabic
                ? "المزيج المثالي بين البراونيز الغني والكوكيز المقرمش. يتوفر كلاسيك أو محشو بكيندر أو نوتيلا."
                : "The perfect fusion of rich brownie and crunchy cookie. Available classic or filled with Kinder or Nutella."}
            </p>
          </div>

          {/* Product card */}
          <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
            {/* Image */}
            <div className="group relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card shadow-soft sm:w-72 sm:shrink-0">
              <img
                src={BROOKIES_IMAGE}
                alt={isArabic ? "بروكيز" : "Brookies"}
                width={512}
                height={512}
                className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              {/* Price badge */}
              <div className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3.5 py-1.5 backdrop-blur-sm shadow-soft">
                <span className="text-xs text-muted-foreground">
                  {isArabic ? "ابتداءً من" : "From"}{" "}
                </span>
                <span className="font-display text-base font-bold text-accent">
                  {brookies[0]?.price ?? 160} DH
                </span>
              </div>
            </div>

            {/* Info + CTA */}
            <div className="flex flex-1 flex-col">
              {/* Option cards */}
              <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {isArabic ? "خيارات الحشوة" : "Filling Options"}
              </p>
              <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {brookies.map((opt) => (
                  <div
                    key={opt.id}
                    className={`flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-soft ${!opt.inStock ? "opacity-50" : ""}`}
                  >
                    <span className="font-display text-sm font-bold text-foreground">
                      {opt.name[isArabic ? "ar" : "en"]}{" "}
                      {opt.inStock ? "" : isArabic ? "(نفدت الكمية)" : "(Out of stock)"}
                    </span>
                    <span className="mt-2 font-display text-base font-semibold text-accent">
                      {opt.price} DH
                    </span>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <button
                type="button"
                id="brookies-add-btn"
                onClick={() => setModalOpen(true)}
                disabled={brookies.every((b) => !b.inStock)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-accent px-8 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02] sm:w-auto disabled:opacity-50 disabled:hover:scale-100"
              >
                {isArabic
                  ? brookies.every((b) => !b.inStock) ? "نفدت الكمية" : "اطلبي الآن"
                  : brookies.every((b) => !b.inStock) ? "Out of stock" : "Order Now"}
                {brookies.some((b) => b.inStock) && <ChevronRight className="size-4 opacity-70" />}
              </button>
            </div>
          </div>
        </div>
      </section>

      <BrookieModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        brookies={brookies.filter((b) => b.inStock)}
      />
    </>
  );
}
