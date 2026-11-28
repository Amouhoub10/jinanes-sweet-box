import heroImg from "@/assets/hero-cookies.jpg";
import { useLanguage } from "@/context/LanguageContext";

export function Hero() {
  const { isArabic } = useLanguage();

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-10 size-64 rounded-full border-2 border-dashed border-accent/25" />
      <div className="pointer-events-none absolute -right-16 bottom-0 size-72 rounded-full border-2 border-dotted border-primary/15" />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-24">
        <div className="text-left">
          <span className="inline-flex items-center rounded-full bg-accent/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {isArabic ? "مصنوع يدويًا في طنجة" : "Handmade in Tangier"}
          </span>
          <h1 className="mt-5 font-display text-4xl leading-[1.05] font-bold text-foreground md:text-6xl">
            {isArabic ? (
              <>
                كوكيز طرية،
                <span className="block text-accent">محشّية بسخاء.</span>
              </>
            ) : (
              <>
                Soft cookies,
                <span className="block text-accent">generously filled.</span>
              </>
            )}
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
            {isArabic
              ? "كوكيز لذيذ يحضَّر يوميًا لتختار منها علبتك أو طلبك بالقطعة. التوصيل والاستلام في طنجة"
              : "Artisan cookies prepared daily so you can build a box or order pieces individually. Delivery and pickup in Tangier, kept simple."}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#box-builder"
              className="inline-flex items-center justify-center rounded-2xl bg-accent px-7 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-transform hover:scale-[1.02]"
            >
              {isArabic ? "صمّم علبتي" : "Build my box"}
            </a>
            <a
              href="#a-la-carte"
              className="inline-flex items-center justify-center rounded-2xl border-2 border-foreground/15 bg-card px-7 py-4 font-display text-base font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              {isArabic ? "كوكيز بالقطعة" : "Single cookies"}
            </a>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-warm">
            <img
              src={heroImg}
              alt={isArabic ? "كوكيز جنان سويتس" : "Jinane Sweets cookies"}
              width={1280}
              height={1024}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 left-5 rounded-2xl bg-card px-5 py-3 shadow-soft md:left-auto md:right-6">
            <p className="font-display text-sm font-semibold text-foreground">
              {isArabic ? "29 نكهة" : "29 flavors"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isArabic ? "ابتداءً من 14 درهم للقطعة" : "From 14 DH per cookie"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
