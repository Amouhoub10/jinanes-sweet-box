import { useState } from "react";
import { X, ShoppingCart, Check, ChevronRight, MessageCircle } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { useMenuOverrides, type LiveMiniScop } from "@/context/MenuOverridesContext";
import { SCOP_FLAVORS, MINI_SCOP_IMAGE, WHATSAPP_NUMBER, type ScopFlavor } from "@/data/menu";
import customScoopImage from "@/assets/menu/big_scoop.png";
import bigScopImage2 from "@/assets/menu/big_scoop2.png";

// ─── Flavor Picker Modal ─────────────────────────────────────────────────────

function FlavorModal({
  open,
  onClose,
  miniScop,
}: {
  open: boolean;
  onClose: () => void;
  miniScop: LiveMiniScop;
}) {
  const { addScop, openCart } = useCart();
  const { isArabic, locale } = useLanguage();
  const [chosen, setChosen] = useState<ScopFlavor | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!chosen) return;
    addScop(chosen.id, chosen.name, miniScop.price, qty);
    setAdded(true);
    toast.success(
      isArabic
        ? `أضيف ${qty} ميني سكوب بنكهة ${chosen.name.ar} إلى السلة.`
        : `${qty} Mini Scop (${chosen.name.en}) added to cart.`,
    );
    setTimeout(() => {
      setAdded(false);
      setChosen(null);
      setQty(1);
      onClose();
      openCart();
    }, 700);
  };

  const handleClose = () => {
    setChosen(null);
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
        aria-label={isArabic ? "اختار نكهة الميني سكوب" : "Choose Mini Scop flavor"}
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
              {isArabic ? "اختاري نكهتك" : "Choose your flavor"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isArabic ? `${miniScop.price} DH / قطعة` : `${miniScop.price} DH / piece`}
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

        {/* Flavor grid */}
        <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
          {SCOP_FLAVORS.map((flavor) => {
            const isSelected = chosen?.id === flavor.id;
            return (
              <button
                key={flavor.id}
                type="button"
                onClick={() => setChosen(flavor)}
                className={`relative flex flex-col items-center justify-center gap-2 rounded-2xl border-2 px-3 py-4 text-center transition-all duration-200 ${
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
                  className={`text-sm font-semibold leading-tight ${
                    isSelected ? "text-accent" : "text-foreground"
                  }`}
                >
                  {flavor.name[locale]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quantity + CTA */}
        {chosen && (
          <div className="border-t border-border px-5 pb-6 pt-4">
            {/* Quantity row */}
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

            {/* Confirm button */}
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
                    ? `أضيفي إلى السلة — ${qty * miniScop.price} DH`
                    : `Add to cart — ${qty * miniScop.price} DH`}
                </>
              )}
            </button>
          </div>
        )}

        {!chosen && (
          <div className="px-5 pb-6 pt-1 text-center text-sm text-muted-foreground">
            {isArabic ? "اضغطي على نكهة لتختاريها" : "Tap a flavor to select it"}
          </div>
        )}
      </div>
    </>
  );
}

// ─── Mini Scop Section ───────────────────────────────────────────────────────

export function MiniScopSection() {
  const { isArabic } = useLanguage();
  const { miniScop } = useMenuOverrides();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section id="mini-scop" className="scroll-mt-20 bg-secondary/60 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          {/* Section header */}
          <div className="text-left">
            <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {isArabic ? "اكتشف" : "Discover"}
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
              {isArabic ? "ميني سكوب" : "Mini Scop"}
            </h2>
            <p className="mt-3 max-w-lg text-muted-foreground">
              {isArabic
                ? "سكوب صغير بنكهتك المفضلة — غنية وكريمية. اختاري واحدة من النكهات الرائعة."
                : "A small scoop in your favorite flavor — rich and creamy. Pick from our amazing flavors."}
            </p>
          </div>

          {/* Product card */}
          <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
            {/* Image */}
            <div className="group relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card shadow-soft sm:w-72 sm:shrink-0">
              <img
                src={MINI_SCOP_IMAGE}
                alt={isArabic ? "ميني سكوب" : "Mini Scop"}
                width={512}
                height={512}
                className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              {/* Price badge */}
              <div className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1.5 backdrop-blur-sm">
                <span className="font-display text-base font-bold text-accent">
                  {miniScop.price} DH
                </span>
                <span className="ml-1 text-xs text-muted-foreground">
                  {isArabic ? "/ قطعة" : "/ piece"}
                </span>
              </div>
            </div>

            {/* Info + CTA */}
            <div className="flex flex-1 flex-col">
              {/* Available flavors preview */}
              <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {isArabic ? "النكهات المتاحة" : "Available flavors"}
              </p>
              <div className="flex flex-wrap gap-2">
                {SCOP_FLAVORS.map((flavor) => (
                  <span
                    key={flavor.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground shadow-soft transition-shadow hover:shadow-warm"
                  >
                    {flavor.name[isArabic ? "ar" : "en"]}
                  </span>
                ))}
              </div>

              {/* CTA */}
              <button
                type="button"
                id="mini-scop-add-btn"
                onClick={() => setModalOpen(true)}
                disabled={!miniScop.inStock}
                className="mt-8 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-accent px-8 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02] sm:w-auto disabled:opacity-50 disabled:hover:scale-100"
              >
                {isArabic
                  ? miniScop.inStock
                    ? "اطلبي الآن"
                    : "نفدت الكمية"
                  : miniScop.inStock
                    ? "Order Now"
                    : "Out of stock"}
                {miniScop.inStock && <ChevronRight className="size-4 opacity-70" />}
              </button>
            </div>
          </div>
        </div>
      </section>

      <FlavorModal open={modalOpen} onClose={() => setModalOpen(false)} miniScop={miniScop} />
    </>
  );
}

// ─── Big Scop Section ────────────────────────────────────────────────────────

function BigScopSection() {
  const { isArabic } = useLanguage();

  const waMessage = isArabic
    ? "مرحبا، أريد طلب Big Scop مخصص — هل يمكنكم مساعدتي؟"
    : "Hi, I'd like to order a custom Big Scop — can you help me?";

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;

  return (
    <section id="big-scop" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="text-left">
          <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {isArabic ? "حسب الطلب" : "Custom order"}
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
            {isArabic ? "بيغ سكوب" : "Big Scop"}
          </h2>
          <p className="mt-3 max-w-lg text-muted-foreground">
            {isArabic
              ? "سكوب كبير قابل للتخصيص بالكامل ويعتمد تمامًا على طلب العميل. تواصلي معنا مباشرة عبر واتساب لتحديد التفاصيل."
              : "A big scoop — completely customizable and depends on what the client orders. Reach out via WhatsApp to share your preferences and we'll take care of the rest."}
          </p>
        </div>

        {/* Product card */}
        <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
          {/* Image */}
          <div className="grid relative w-full max-w-sm grid-cols-1 gap-2 overflow-hidden rounded-3xl sm:w-72 sm:shrink-0">
            <img
              src={customScoopImage}
              alt={isArabic ? "بيغ سكوب 1" : "Big Scop 1"}
              width={512}
              height={512}
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <img
              src={bigScopImage2}
              alt={isArabic ? "بيغ سكوب 2" : "Big Scop 2"}
              width={512}
              height={512}
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            {/* Custom badge and price */}
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <span className="rounded-full bg-accent px-3 py-1.5 font-display text-sm font-bold text-accent-foreground">
                {isArabic ? "حسب طلبك" : "Made to order"}
              </span>
              <span className="rounded-full bg-background/90 px-3 py-1.5 font-display text-sm font-bold text-accent backdrop-blur-sm">
                80 DH
              </span>
            </div>
          </div>

          {/* Info + CTA */}
          <div className="flex flex-1 flex-col">
            {/* What to expect */}
            <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {isArabic ? "ماذا ستحصلين؟" : "What to expect"}
            </p>
            <ul className="mb-8 flex flex-col gap-2">
              {(isArabic
                ? [
                    "نكهة أو مزيج من النكهات حسب اختيارك",
                    "حجم أكبر مناسب للمناسبات والمشاركة",
                    "تغليف أنيق وعرض مميز",
                    "سعر يتحدد حسب المواصفات",
                  ]
                : [
                    "One flavor or a mix — entirely your choice",
                    "Larger serving, perfect for sharing or special occasions",
                    "Elegant packaging and presentation",
                    "Price set based on your specifications",
                  ]
              ).map((point, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                    <svg viewBox="0 0 12 12" fill="none" className="size-3">
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            {/* WhatsApp CTA */}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="big-scop-whatsapp-btn"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-8 py-4 font-display text-base font-semibold text-white shadow-warm transition-all duration-200 hover:scale-[1.02] hover:brightness-110 sm:w-auto"
            >
              <MessageCircle className="size-5" />
              {isArabic ? "اطلبي عبر واتساب" : "Order via WhatsApp"}
            </a>

            <p className="mt-3 text-xs text-muted-foreground">
              {isArabic
                ? "سنرد عليك في أقرب وقت لتحديد التفاصيل والسعر."
                : "We'll get back to you quickly to confirm details and pricing."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Combined export ──────────────────────────────────────────────────────────



export function MiniScopPage() {
  return (
    <>
      <MiniScopSection />
      <BigScopSection />
    </>
  );
}
