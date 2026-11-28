import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { useDeliveryFee } from "@/context/DeliveryFeeContext";
import { buildOrderMessage, whatsappUrl } from "@/lib/order";

type Locale = "ar" | "en";

function getSchema(locale: Locale, delivery: boolean) {
  const copy = {
    ar: {
      nameRequired: "الاسم مطلوب",
      nameTooLong: "الاسم طويل جدًا",
      phoneRequired: "رقم الهاتف مطلوب",
      phoneTooLong: "رقم الهاتف طويل جدًا",
      phoneInvalid: "رقم الهاتف غير صالح",
      addressRequired: "العنوان مطلوب",
      addressTooLong: "العنوان طويل جدًا",
      notesTooLong: "التعليمات طويلة جدًا",
    },
    en: {
      nameRequired: "Name is required",
      nameTooLong: "Name is too long",
      phoneRequired: "Phone number is required",
      phoneTooLong: "Phone number is too long",
      phoneInvalid: "Invalid phone number",
      addressRequired: "Address is required",
      addressTooLong: "Address is too long",
      notesTooLong: "Instructions are too long",
    },
  }[locale];

  return z.object({
    name: z.string().trim().min(2, copy.nameRequired).max(80, copy.nameTooLong),
    phone: z
      .string()
      .trim()
      .min(8, copy.phoneRequired)
      .max(20, copy.phoneTooLong)
      .regex(/^[0-9+\s().-]+$/, copy.phoneInvalid),
    address: delivery
      ? z.string().trim().min(5, copy.addressRequired).max(400, copy.addressTooLong)
      : z.string().optional(),
    notes: z.string().trim().max(500, copy.notesTooLong).optional(),
  });
}

type Errors = Partial<Record<"name" | "phone" | "address" | "notes", string>>;

const field =
  "w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent";

export function CheckoutForm({ onBack }: { onBack: () => void }) {
  const {
    boxes,
    items,
    scops,
    customScoops,
    miniCookies,
    brookies,
    cookieBites,
    cupCookies,
    cookieCakes,
    cakeSlices,
    cakes,
    brownies,
    total,
    count,
    clear,
    closeCart,
  } = useCart();
  const { isArabic, locale } = useLanguage();
  const { deliveryFee } = useDeliveryFee();
  const [values, setValues] = useState({ name: "", phone: "", address: "", notes: "" });
  const [delivery, setDelivery] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const schema = getSchema(locale, delivery);
  const orderTotal = total + (delivery ? deliveryFee : 0);

  const set = (key: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Errors;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    const message = buildOrderMessage(
      boxes,
      items,
      scops,
      customScoops,
      miniCookies,
      brookies,
      cookieBites,
      cupCookies,
      cookieCakes,
      cakeSlices,
      cakes,
      brownies,
      orderTotal,
      { ...parsed.data, delivery, deliveryFee: delivery ? deliveryFee : 0 },
      locale,
    );
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
    toast.success(isArabic ? "تم إرسال الطلب إلى واتساب!" : "Order sent to WhatsApp!");
    clear();
    closeCart();
  };

  return (
    <form onSubmit={submit} className="flex h-full flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <fieldset>
          <legend className="mb-1.5 block text-sm font-medium text-foreground">
            {isArabic ? "طريقة الاستلام" : "Fulfillment"}
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border p-3 text-sm text-foreground">
              <input
                type="radio"
                name="fulfillment"
                checked={!delivery}
                onChange={() => setDelivery(false)}
                className="accent-accent"
              />
              {isArabic ? "استلام" : "Pickup (free)"}
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-border p-3 text-sm text-foreground">
              <input
                type="radio"
                name="fulfillment"
                checked={delivery}
                onChange={() => setDelivery(true)}
                className="accent-accent"
              />
              {isArabic ? `توصيل (+${deliveryFee} DH)` : `Delivery (+${deliveryFee} DH)`}
            </label>
          </div>
        </fieldset>
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground">
            {isArabic ? "الاسم الكامل *" : "Full name *"}
          </label>
          <input
            id="name"
            className={field}
            value={values.name}
            onChange={set("name")}
            maxLength={80}
          />
          {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-foreground">
            {isArabic ? "رقم الهاتف *" : "Phone number *"}
          </label>
          <input
            id="phone"
            inputMode="tel"
            className={field}
            value={values.phone}
            onChange={set("phone")}
            maxLength={20}
            placeholder={isArabic ? "06 12 34 56 78" : "06 12 34 56 78"}
          />
          {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone}</p>}
        </div>
        {delivery && (
          <div>
            <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-foreground">
              {isArabic ? "عنوان التوصيل *" : "Delivery address *"}
            </label>
            <textarea
              id="address"
              rows={3}
              className={field}
              value={values.address}
              onChange={set("address")}
              maxLength={400}
            />
            {errors.address && <p className="mt-1 text-xs text-destructive">{errors.address}</p>}
          </div>
        )}
        <div>
          <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-foreground">
            {isArabic ? "تعليمات خاصة" : "Special instructions"}
          </label>
          <textarea
            id="notes"
            rows={2}
            className={field}
            value={values.notes}
            onChange={set("notes")}
            maxLength={500}
          />
          {errors.notes && <p className="mt-1 text-xs text-destructive">{errors.notes}</p>}
        </div>
      </div>

      <div className="space-y-2 border-t border-border p-4">
        {delivery && (
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{isArabic ? "رسوم التوصيل" : "Delivery fee"}</span>
            <span>{deliveryFee} DH</span>
          </div>
        )}
        <div className="flex items-center justify-between font-display text-lg font-bold text-foreground">
          <span>{isArabic ? "المجموع" : "Total"}</span>
          <span className="text-accent">
            {customScoops.length > 0 && orderTotal === 0
              ? isArabic
                ? "يحدد عبر واتساب"
                : "Confirmed on WhatsApp"
              : `${orderTotal} DH`}
          </span>
        </div>
        <button
          type="submit"
          disabled={count === 0}
          className="w-full rounded-2xl bg-accent px-6 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-transform hover:scale-[1.01]"
        >
          {isArabic ? "أرسلي الطلب عبر واتساب" : "Order via WhatsApp"}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="w-full rounded-2xl px-6 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {isArabic ? "العودة إلى السلة" : "Back to cart"}
        </button>
      </div>
    </form>
  );
}
