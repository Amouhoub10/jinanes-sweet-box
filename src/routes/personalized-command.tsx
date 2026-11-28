import { useState, type FormEvent } from "react";

import { createFileRoute } from "@tanstack/react-router";
import { Send } from "lucide-react";

import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/context/LanguageContext";
import { WHATSAPP_NUMBER } from "@/data/menu";

const title = "Personalized Command | Jinane Sweets";
const description = "Send a custom order request for anything not on the menu.";

export const Route = createFileRoute("/personalized-command")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PersonalizedCommandPage,
});

function PersonalizedCommandPage() {
  const [request, setRequest] = useState("");
  const { isArabic } = useLanguage();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = request.trim();
    if (!trimmed) return;

    const message = `${isArabic ? "طلب مخصص" : "Custom order request"}\n${trimmed}`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="max-w-2xl text-left">
          <span className="inline-flex items-center rounded-full border border-dashed border-accent/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {isArabic ? "طلب مخصص" : "Custom request"}
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold text-foreground md:text-5xl">
            {isArabic ? "طلب مخصص" : "Personalized Command"}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {isArabic
              ? "اكتبي أي طلب مخصص إذا كانت الزبونة تريد شيئًا غير موجود في القائمة."
              : "Type any custom request if the customer wants something that is not on the menu."}
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <form
            onSubmit={handleSubmit}
            className="rounded-[2rem] border border-border bg-card p-6 shadow-soft md:p-8"
          >
            <label htmlFor="custom-request" className="block text-sm font-medium text-foreground">
              {isArabic ? "الطلب المخصص" : "Custom order request"}
            </label>
            <Textarea
              id="custom-request"
              value={request}
              onChange={(event) => setRequest(event.target.value)}
              placeholder={
                isArabic
                  ? "مثال: كيكة عيد ميلاد، كب كيك، قطعة كيك، رسالة خاصة، أو أي شيء آخر..."
                  : "Example: birthday cake, cupcakes, a cake slice, special message, or anything else..."
              }
              className="mt-3 min-h-40 rounded-2xl border-border bg-background px-4 py-4 text-base"
            />
            <button
              type="submit"
              disabled={!request.trim()}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              <Send className="size-4" />
              {isArabic ? "إرسال الطلب" : "Send request"}
            </button>
          </form>

          <div className="rounded-[2rem] border border-dashed border-border bg-secondary/60 p-6 shadow-soft md:p-8">
            <h2 className="font-display text-2xl font-bold text-foreground">
              {isArabic ? "ماذا تكتبين" : "What to write"}
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>{isArabic ? "• اسم المنتج أو نوعه" : "• Product name or type"}</li>
              <li>{isArabic ? "• الكمية والحجم" : "• Quantity and size"}</li>
              <li>{isArabic ? "• النكهة أو الحشوة" : "• Flavor or filling"}</li>
              <li>{isArabic ? "• التاريخ وأي تفاصيل خاصة" : "• Date and any special details"}</li>
            </ul>
            <p className="mt-6 text-sm text-muted-foreground">
              {isArabic
                ? "تبقى هذه الصفحة مرنة لتضيفي أي طلب خاص بدون تغيير صفحات القائمة."
                : "This page stays flexible so you can add any special order without changing the menu pages."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
