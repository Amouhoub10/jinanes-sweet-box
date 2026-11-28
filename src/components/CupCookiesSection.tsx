import React, { useState } from "react";
import { ChevronRight, Check, ShoppingCart, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  CUP_COOKIE_CLASSIC_FLAVORS,
  CUP_COOKIE_PRESTIGE_FLAVORS,
  CUP_COOKIES_IMAGE,
  CUP_COOKIES_PRESTIGE_IMAGE,
} from "@/data/menu";
import { useMenuOverrides, type LiveCupCookieTier } from "@/context/MenuOverridesContext";

type Category = "classic" | "prestige";

function CupCookiesModal({
  open,
  onClose,
  initialCategory,
  classicTiers,
  prestigeTiers,
}: {
  open: boolean;
  onClose: () => void;
  initialCategory: Category;
  classicTiers: LiveCupCookieTier[];
  prestigeTiers: LiveCupCookieTier[];
}) {
  const { addCupCookies, openCart } = useCart();
  const { isArabic, locale } = useLanguage();

  const [category, setCategory] = useState<Category>(initialCategory);
  
  const flavorsList = category === "classic" ? CUP_COOKIE_CLASSIC_FLAVORS : CUP_COOKIE_PRESTIGE_FLAVORS;
  const tiersList = category === "classic" ? classicTiers : prestigeTiers;
  
  const [tierId, setTierId] = useState<string>(tiersList[0]?.id || '');
  const [selectedFlavorIds, setSelectedFlavorIds] = useState<string[]>([]);
  const [added, setAdded] = useState(false);

  // Sync category when modal opens
  React.useEffect(() => {
    if (open) {
      setCategory(initialCategory);
      const newTiers = initialCategory === "classic" ? classicTiers : prestigeTiers;
      if (newTiers.length > 0) setTierId(newTiers[0].id);
      setSelectedFlavorIds([]);
    }
  }, [open, initialCategory, classicTiers, prestigeTiers]);

  // When category changes, reset tier and flavors
  const handleCategoryChange = (cat: Category) => {
    setCategory(cat);
    const newTiers = cat === "classic" ? classicTiers : prestigeTiers;
    if (newTiers.length > 0) setTierId(newTiers[0].id);
    setSelectedFlavorIds([]);
  };

  const selectedTier = tiersList.find(t => t.id === tierId) || tiersList[0];
  const maxFlavors = flavorsList.length; // Allow selecting any number of available flavors

  const toggleFlavor = (id: string) => {
    if (selectedFlavorIds.includes(id)) {
      setSelectedFlavorIds(prev => prev.filter(f => f !== id));
    } else {
      if (selectedFlavorIds.length < maxFlavors) {
        setSelectedFlavorIds(prev => [...prev, id]);
      }
    }
  };

  const isValid = selectedFlavorIds.length > 0;

  const handleAdd = () => {
    if (!isValid) return;

    const selectedFlavorsData = selectedFlavorIds.map(id => flavorsList.find(f => f.id === id)!).filter(Boolean);
    
    addCupCookies(category, selectedFlavorsData, tierId, selectedTier.qty, selectedTier.price);
    setAdded(true);
    toast.success(
      isArabic
        ? `تم إضافة علبة كب كوكيز ${category === "classic" ? "كلاسيك" : "برستيج"} (${selectedTier.qty} قطعة) إلى السلة`
        : `Cup Cookies ${category === "classic" ? "Classic" : "Prestige"} (${selectedTier.qty} pcs) added to cart`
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
      <div onClick={handleClose} className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm transition-opacity" />
      <div className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-h-[90vh] max-w-xl overflow-y-auto rounded-t-3xl bg-background shadow-warm sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-3xl">
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="h-1 w-12 rounded-full bg-border" />
        </div>

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/95 px-5 py-4 backdrop-blur-sm">
          <div>
            <h2 className="font-display text-base font-bold text-foreground sm:text-lg">
              {isArabic ? "اختر تشكيلة كب كوكيز" : "Choose your Cup Cookies mix"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex size-8 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-6 p-5">
          {/* Category Selection */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {isArabic ? "1. اختر الفئة" : "1. Select Category"}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleCategoryChange("classic")}
                className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition-all ${
                  category === "classic" ? "border-accent bg-accent/8 shadow-soft" : "border-border bg-card hover:border-accent/40"
                }`}
              >
                <div className="flex w-full justify-between items-center">
                  <span className="font-bold text-foreground">
                    {isArabic ? "كلاسيك" : "Classic"}
                  </span>
                  {category === "classic" && <Check className="size-4 text-accent" />}
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleCategoryChange("prestige")}
                className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition-all ${
                  category === "prestige" ? "border-accent bg-accent/8 shadow-soft" : "border-border bg-card hover:border-accent/40"
                }`}
              >
                <div className="flex w-full justify-between items-center">
                  <span className="font-bold text-foreground">
                    {isArabic ? "برستيج" : "Prestige"}
                  </span>
                  {category === "prestige" && <Check className="size-4 text-accent" />}
                </div>
              </button>
            </div>
          </div>

          {/* Size Selection */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {isArabic ? "2. حجم العلبة" : "2. Box Size"}
            </label>
            <div className="grid grid-cols-2 gap-3">
              {tiersList.map(tier => {
                const disabled = !tier.inStock;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setTierId(tier.id);
                      setSelectedFlavorIds([]);
                    }}
                    className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition-all ${
                      tierId === tier.id ? "border-accent bg-accent/8 shadow-soft" : "border-border bg-card hover:border-accent/40"
                    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex w-full justify-between items-center">
                      <span className="font-bold text-foreground">
                        {tier.qty} {isArabic ? "قطعة" : "pcs"} {disabled ? (isArabic ? '(نفدت الكمية)' : '(Out of stock)') : ''}
                      </span>
                      {tierId === tier.id && <Check className="size-4 text-accent" />}
                    </div>
                    <span className="mt-1 text-sm font-medium text-accent">{tier.price} DH</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Flavors Selection */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <span>{isArabic ? "3. اختر النكهات" : "3. Choose flavors"}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {flavorsList.map((flavor) => {
                const selected = selectedFlavorIds.includes(flavor.id);
                return (
                  <button
                    key={flavor.id}
                    type="button"
                    onClick={() => toggleFlavor(flavor.id)}
                    className={`flex items-center justify-center rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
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
        </div>

        <div className="sticky bottom-0 border-t border-border bg-background p-5">
          <button
            type="button"
            onClick={handleAdd}
            disabled={!isValid || added}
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
                  ? `إضافة إلى السلة — ${selectedTier.price} DH`
                  : `Add to cart — ${selectedTier.price} DH`}
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}

export function CupCookiesSection() {
  const { isArabic } = useLanguage();
  const { cupClassicTiers, cupPrestigeTiers } = useMenuOverrides();
  const [modalOpen, setModalOpen] = useState(false);
  const [initialCategory, setInitialCategory] = useState<Category>("classic");

  return (
    <>
      <section id="cup-cookies" className="scroll-mt-20 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              <Sparkles className="size-3.5" />
              {isArabic ? "جديد" : "new"}
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
              {isArabic ? "كب كوكيز" : "Cup Cookies"}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground md:mx-0">
              {isArabic
                ? "استمتع بتشكيلة الكب كوكيز اللذيذة كلاسيك وبرستيج، متوفرة بعلب 12 أو 24 قطعة."
                : "Enjoy our delicious selection of Cup Cookies Classic and Prestige, available in boxes of 12 or 24 pieces."}
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {/* Classic Card */}
            <div className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-transform duration-300 hover:-translate-y-1 hover:shadow-warm">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={CUP_COOKIES_IMAGE}
                  alt={isArabic ? "كب كوكيز كلاسيك" : "Cup Cookies Classic"}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-sm font-bold text-foreground backdrop-blur-sm">
                  {isArabic ? "كلاسيك" : "Classic"}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-xl font-bold text-foreground">
                  {isArabic ? "كب كوكيز كلاسيك" : "Cup Cookies Classic"}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground flex-1">
                  {isArabic
                    ? "نكهات كلاسيكية رائعة: لوتس، فستق، شوكولاتة بيضاء، كنافة شوكولاتة بلجيكية، نوتيلا، كيندر."
                    : "Amazing classic flavors: Lotus, Pistache, White Choc, Kunafa Belge, Nutella, Kinder."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-accent">
                  {cupClassicTiers.map((t) => (
                    <span key={t.id} className={`rounded-lg bg-accent/10 px-2 py-1 ${!t.inStock ? 'opacity-50 line-through' : ''}`}>{t.price} DH / {t.qty} {isArabic ? "قطعة" : "pcs"}</span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setInitialCategory("classic");
                    setModalOpen(true);
                  }}
                  disabled={cupClassicTiers.every(t => !t.inStock)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-secondary px-6 py-3 font-display text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                >
                  {isArabic ? (cupClassicTiers.every(t => !t.inStock) ? "نفدت الكمية" : "اختر النكهات") : (cupClassicTiers.every(t => !t.inStock) ? "Out of stock" : "Choose flavors")}
                  {cupClassicTiers.some(t => t.inStock) && <ChevronRight className="size-4" />}
                </button>
              </div>
            </div>

            {/* Prestige Card */}
            <div className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-transform duration-300 hover:-translate-y-1 hover:shadow-warm">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={CUP_COOKIES_PRESTIGE_IMAGE}
                  alt={isArabic ? "كب كوكيز برستيج" : "Cup Cookies Prestige"}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute left-4 top-4 rounded-full bg-accent/90 px-3 py-1 text-sm font-bold text-accent-foreground backdrop-blur-sm">
                  {isArabic ? "برستيج" : "Prestige"}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-xl font-bold text-foreground">
                  {isArabic ? "كب كوكيز برستيج" : "Cup Cookies Prestige"}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground flex-1">
                  {isArabic
                    ? "تشكيلة فاخرة من النكهات: تيراميسو، كريم بروليه، ليمون، فستق، كرامبل."
                    : "Luxury flavor selection: Tiramisu, Crème Brûlée, Citron, Pistache, Crumble."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-accent">
                  {cupPrestigeTiers.map((t) => (
                    <span key={t.id} className={`rounded-lg bg-accent/10 px-2 py-1 ${!t.inStock ? 'opacity-50 line-through' : ''}`}>{t.price} DH / {t.qty} {isArabic ? "قطعة" : "pcs"}</span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setInitialCategory("prestige");
                    setModalOpen(true);
                  }}
                  disabled={cupPrestigeTiers.every(t => !t.inStock)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3 font-display text-sm font-semibold text-accent-foreground transition-transform hover:scale-[1.02] shadow-warm disabled:opacity-50 disabled:hover:scale-100"
                >
                  {isArabic ? (cupPrestigeTiers.every(t => !t.inStock) ? "نفدت الكمية" : "اطلب برستيج") : (cupPrestigeTiers.every(t => !t.inStock) ? "Out of stock" : "Order Prestige")}
                  {cupPrestigeTiers.some(t => t.inStock) && <ChevronRight className="size-4 opacity-80" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CupCookiesModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialCategory={initialCategory}
        classicTiers={cupClassicTiers}
        prestigeTiers={cupPrestigeTiers}
      />
    </>
  );
}
