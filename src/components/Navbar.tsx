import { Menu, Languages, ShoppingBag } from "lucide-react";
import { Link } from "@tanstack/react-router";

import logo from "@/assets/logo.jpg";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";

const navLinks = [
  { to: "/", en: "Cookies", ar: "الكوكيز" },
  { to: "/mini-scop", en: "Scoop", ar: "سكوب" },
  { to: "/brownies", en: "Brownies", ar: "براونيز" },
  { to: "/others", en: "Cakes & More", ar: "كيكات وأكثر" },
  { to: "/personalized-command", en: "Personalized Command", ar: "طلب مخصص" },
] as const;

export function Navbar() {
  const { count, openCart } = useCart();
  const { isArabic, locale, toggleLocale } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:h-20">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src={logo}
            alt="Jinane Sweets"
            width={816}
            height={816}
            className="size-11 md:size-12"
          />
          <span className="font-display text-lg leading-none font-semibold text-foreground md:text-xl">
            Jinane Sweets
            <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Delicious Sweets & More
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeProps={{ className: "text-accent" }}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-accent"
            >
              {locale === "ar" ? link.ar : link.en}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-accent hover:text-accent md:hidden"
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="flex w-[85vw] max-w-sm flex-col">
              <div className="pt-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {isArabic ? "الصفحات" : "Pages"}
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  {navLinks.map((link) => (
                    <SheetClose asChild key={link.to}>
                      <Link
                        to={link.to}
                        activeProps={{ className: "border-accent bg-accent/10 text-accent" }}
                        className="rounded-2xl border border-border bg-card px-4 py-3 text-base font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
                      >
                        {locale === "ar" ? link.ar : link.en}
                      </Link>
                    </SheetClose>
                  ))}
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={isArabic ? "Switch to English" : "Switch to Arabic"}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <Languages className="size-4" />
            <span>{isArabic ? "EN" : "AR"}</span>
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={isArabic ? "Open cart" : "Open cart"}
            className="relative flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-warm transition-transform hover:scale-105"
          >
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-foreground px-1.5 py-0.5 text-[11px] font-bold text-background">
                {count}
              </span>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}
