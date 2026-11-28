import { useState } from "react";
import { ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useCatalogProducts } from "@/context/CatalogProductsContext";
import { useLanguage } from "@/context/LanguageContext";
import { type BrownieProduct } from "@/data/menu";
import { catalogProductToBrownie } from "@/lib/catalog-products";
import { useMenuOverrides } from "@/context/MenuOverridesContext";
import { Stepper } from "./Stepper";

export function BrowniesSection() {
  const { addBrownie, setBrownieQuantity, brownies: cartBrownies, openCart } = useCart();
  const { isArabic, locale } = useLanguage();
  const { brownies: liveBrownies } = useMenuOverrides();
  const { bySection } = useCatalogProducts();

  const customBrownies = bySection.brownies.map((product) => ({
    ...catalogProductToBrownie(product),
    inStock: product.inStock,
  }));
  const allBrownies = [...liveBrownies, ...customBrownies];

  const getQtyForBrownie = (productId: string) => {
    const line = cartBrownies.find((l) => l.product.id === productId);
    return line?.quantity ?? 0;
  };

  const handleAdd = (product: BrownieProduct) => {
    addBrownie(product);
    toast.success(
      isArabic ? `تمت إضافة ${product.name.ar} إلى السلة.` : `${product.name.en} added to cart.`,
    );
    openCart();
  };

  // Image Carousel Component for items with multiple images
  const ImageCarousel = ({ images, alt }: { images: string[]; alt: string }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const next = () => setCurrentIndex((prev) => (prev + 1) % images.length);
    const prev = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

    if (images.length === 0) return null;
    if (images.length === 1) {
      return (
        <img
          src={images[0]}
          alt={alt}
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      );
    }

    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <img
          src={images[currentIndex]}
          alt={`${alt} - view ${currentIndex + 1}`}
          className="h-full w-full object-cover transition-opacity duration-300"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-between px-2 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            className="flex size-7 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-sm transition-colors hover:bg-background"
            aria-label="Previous image"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            className="flex size-7 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-sm transition-colors hover:bg-background"
            aria-label="Next image"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
          {images.map((_, i) => (
            <div
              key={i}
              className={`size-1.5 rounded-full transition-all ${
                i === currentIndex ? "bg-accent w-3" : "bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <section id="brownies" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="text-left">
          <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {isArabic ? "جديد ومميز" : "New & Special"}
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
            {isArabic ? "براونيز" : "Brownies"}
          </h2>
          <p className="mt-3 max-w-lg text-muted-foreground">
            {isArabic
              ? "تشكيلة واسعة من البراونيز الغنية بالشوكولاتة بأحجام ونكهات متنوعة ترضي جميع الأذواق."
              : "A wide selection of rich chocolate brownies in various sizes and flavors to satisfy every taste."}
          </p>
        </div>

        {/* Brownies grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {allBrownies.map((product) => {
            const qty = getQtyForBrownie(product.id);
            return (
              <div
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-shadow hover:shadow-warm"
              >
                {/* Image */}
                <div className="relative overflow-hidden">
                  <ImageCarousel images={product.images} alt={product.name[locale]} />
                  {/* Price badge */}
                  <div className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1.5 backdrop-blur-sm">
                    <span className="font-display text-base font-bold text-accent">
                      {product.price} DH
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold text-foreground leading-snug">
                    {product.name[locale]}
                  </h3>
                  {product.description && (
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                      {product.description[locale]}
                    </p>
                  )}
                  <div className="flex-1" />

                  {/* Add / Stepper */}
                  <div className="mt-5 pt-2">
                    {!product.inStock ? (
                      <button
                        disabled
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-muted px-5 py-3 font-display text-sm font-semibold text-muted-foreground"
                      >
                        {isArabic ? "نفدت الكمية" : "Out of stock"}
                      </button>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        id={`brownie-add-${product.id}`}
                        onClick={() => handleAdd(product)}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3 font-display text-sm font-semibold text-accent-foreground shadow-warm transition-all duration-200 hover:scale-[1.02]"
                      >
                        <ShoppingCart className="size-4" />
                        {isArabic ? "أضيفي إلى السلة" : "Add to cart"}
                      </button>
                    ) : (
                      <div className="flex items-center justify-between rounded-2xl border border-border px-4 py-2 bg-secondary/50">
                        <span className="text-sm font-semibold text-accent">
                          {qty * product.price} DH
                        </span>
                        <Stepper
                          value={qty}
                          onIncrement={() => addBrownie(product)}
                          onDecrement={() =>
                            setBrownieQuantity(
                              cartBrownies.find((l) => l.product.id === product.id)!.lineId,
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
