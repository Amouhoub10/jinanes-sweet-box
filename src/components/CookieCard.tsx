import cookieThumb from "@/assets/cookie-thumb.jpg";
import { useLanguage } from "@/context/LanguageContext";
import type { Cookie } from "@/lib/products";
import { Stepper } from "./Stepper";

type Props = {
  cookie: Cookie;
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabledIncrement?: boolean | undefined;
  showPrice?: boolean;
  badge?: string;
};

export function CookieCard({
  cookie,
  quantity,
  onIncrement,
  onDecrement,
  disabledIncrement,
  showPrice = true,
  badge,
}: Props) {
  const { isArabic, locale } = useLanguage();
  const out = !cookie.inStock;
  const name = cookie.name[locale];

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-3 shadow-soft transition-shadow ${
        out ? "opacity-55" : "hover:shadow-warm"
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl bg-secondary">
        <img
          src={cookie.imageUrl ?? cookieThumb}
          alt={name}
          loading="lazy"
          width={512}
          height={512}
          className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {badge && (
          <span className="absolute right-2 top-2 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-accent-foreground shadow-sm">
            {badge}
          </span>
        )}
        {out && (
          <span className="absolute left-2 top-2 rounded-full bg-foreground/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-background">
            {isArabic ? "نفد من المخزون" : "Out of stock"}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col px-1">
        <h3 className="font-display text-base leading-tight font-semibold text-foreground">
          {name}
        </h3>
        {showPrice && (
          <p className="mt-1 text-sm font-medium text-accent">
            {cookie.pricePerPiece} DH / {isArabic ? "قطعة" : "piece"}
          </p>
        )}
        <div className="mt-3 flex justify-center pb-1">
          <Stepper
            value={quantity}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
            disabled={out}
            disabledIncrement={disabledIncrement}
          />
        </div>
      </div>
    </div>
  );
}
