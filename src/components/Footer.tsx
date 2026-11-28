import { Link } from "@tanstack/react-router";
import { Instagram, MapPin, Music, Phone, Shield } from "lucide-react";

import logo from "@/assets/logo.jpg";
import { useLanguage } from "@/context/LanguageContext";
import { INSTAGRAM_URL, TIKTOK_URL, WHATSAPP_NUMBER } from "@/data/menu";

export function Footer() {
  const { isArabic } = useLanguage();

  return (
    <footer id="about" className="scroll-mt-20 border-t border-border bg-secondary/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
        <div className="text-left">
          <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
            {isArabic ? "نبذة عن جنان سويتس" : "About Jinane Sweets"}
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
            {isArabic
              ? "جنان سويتس بيت صغير للكوكيز في طنجة. كل قطعة تُحضّر يدوياً بعناية، بنكهات مختارة وبكثير من الشغف. علب مخصصة، كوكيز بالقطعة، توصيل واستلام في طنجة."
              : "Jinane Sweets is a small cookie house in Tangier. Every cookie is prepared by hand with care, selected ingredients, and a lot of passion. Custom boxes, single cookies, delivery, and pickup in Tangier."}
          </p>

          <div className="mt-6 space-y-3 text-sm">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 text-foreground transition-colors hover:text-accent"
            >
              <Phone className="size-4 text-accent" /> +212 687 550 604
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 text-foreground transition-colors hover:text-accent"
            >
              <Instagram className="size-4 text-accent" /> @jinane_sweets
            </a>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 text-foreground transition-colors hover:text-accent"
            >
              <Music className="size-4 text-accent" /> Jinane_sweets
            </a>
            <p className="flex items-center gap-2.5 text-muted-foreground">
              <MapPin className="size-4 text-accent" />{" "}
              {isArabic ? "طنجة، المغرب" : "Tangier, Morocco"}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start justify-center gap-4">
          <img
            src={logo}
            alt="Jinane Sweets"
            loading="lazy"
            width={816}
            height={816}
            className="size-28 rounded-full"
          />
          <div>
            <p className="font-display text-lg font-semibold text-foreground">Jinane Sweets</p>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {isArabic ? "حلويات لذيذة وأكثر" : "Delicious Sweets & More"}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Jinane Sweets — {isArabic ? "طنجة" : "Tangier"}
          </p>
        </div>
      </div>
    </footer>
  );
}
