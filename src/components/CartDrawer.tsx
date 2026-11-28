import { useEffect, useState } from "react";
import { ChevronDown, Trash2, X } from "lucide-react";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { getCookie, getCookieName } from "@/lib/products";
import { CheckoutForm } from "./CheckoutForm";
import { Stepper } from "./Stepper";

export function CartDrawer() {
  const {
    isOpen,
    closeCart,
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
    removeLine,
    setItemQuantity,
    setScopQuantity,
    setCustomScoopQuantity,
    setBrookieQuantity,
    setCookieBitesQuantity,
    setCookieCakeQuantity,
    setCakeSliceQuantity,
    setCakeQuantity,
    setBrownieQuantity,
    count,
  } = useCart();
  const { isArabic, locale } = useLanguage();
  const [checkout, setCheckout] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) setCheckout(false);
  }, [isOpen]);

  return (
    <>
      <div
        onClick={closeCart}
        className={`fixed inset-0 z-40 bg-foreground/40 transition-opacity ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-hidden={!isOpen}
        className={`fixed right-0 top-0 z-50 flex h-dvh w-full max-w-md flex-col bg-background shadow-warm transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="font-display text-xl font-bold text-foreground">
            {checkout
              ? isArabic
                ? "إتمام الطلب"
                : "Checkout"
              : isArabic
                ? `سلة المشتريات${count ? ` (${count})` : ""}`
                : `My cart${count ? ` (${count})` : ""}`}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label={isArabic ? "إغلاق السلة" : "Close cart"}
            className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>

        {checkout ? (
          <CheckoutForm onBack={() => setCheckout(false)} />
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {boxes.length === 0 &&
                items.length === 0 &&
                scops.length === 0 &&
                customScoops.length === 0 &&
                miniCookies.length === 0 &&
                brookies.length === 0 &&
                cookieBites.length === 0 &&
                cupCookies.length === 0 &&
                cookieCakes.length === 0 &&
                cakeSlices.length === 0 &&
                cakes.length === 0 &&
                brownies.length === 0 && (
                  <p className="mt-16 text-center text-sm text-muted-foreground">
                    {isArabic
                      ? "سلتك فارغة. صمّمي علبة أو اختاري كوكيز بالقطعة."
                      : "Your cart is empty. Build a box or choose single cookies."}
                  </p>
                )}

              {boxes.map((box) => (
                <div
                  key={box.lineId}
                  className="rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-semibold text-foreground">
                        {isArabic ? `علبة ${box.pieces} قطعة` : `Box ${box.pieces} pieces`}
                      </p>
                      <p className="text-sm font-medium text-accent">{box.price} DH</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLine(box.lineId)}
                      aria-label={isArabic ? "إزالة العلبة" : "Remove box"}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpanded(expanded === box.lineId ? null : box.lineId)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    {isArabic ? "عرض النكهات" : "View flavors"}
                    <ChevronDown
                      className={`size-3.5 transition-transform ${expanded === box.lineId ? "rotate-180" : ""}`}
                    />
                  </button>
                  {expanded === box.lineId && (
                    <ul className="mt-2 space-y-1 border-t border-border pt-2 text-sm text-muted-foreground">
                      {Object.entries(box.contents).map(([id, qty]) => (
                        <li key={id}>
                          {qty} × {getCookieName(getCookie(id), locale) || id}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

              {items.map((item) => {
                const cookie = getCookie(item.cookieId);
                return (
                  <div
                    key={item.lineId}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                  >
                    <div>
                      <p className="font-display text-base font-semibold text-foreground">
                        {getCookieName(cookie, locale) || item.cookieId}
                      </p>
                      <p className="text-sm font-medium text-accent">
                        {item.quantity * item.unitPrice} DH
                      </p>
                    </div>
                    <Stepper
                      value={item.quantity}
                      onIncrement={() => setItemQuantity(item.cookieId, item.quantity + 1)}
                      onDecrement={() => setItemQuantity(item.cookieId, item.quantity - 1)}
                    />
                  </div>
                );
              })}

              {scops.map((scop) => (
                <div
                  key={scop.lineId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-foreground">
                      Mini Scop — {scop.flavorName[locale]}
                    </p>
                    <p className="text-sm font-medium text-accent">
                      {scop.quantity * scop.unitPrice} DH
                    </p>
                  </div>
                  <Stepper
                    value={scop.quantity}
                    onIncrement={() => setScopQuantity(scop.lineId, scop.quantity + 1)}
                    onDecrement={() => setScopQuantity(scop.lineId, scop.quantity - 1)}
                  />
                </div>
              ))}

              {customScoops.map((customScoop) => (
                <div
                  key={customScoop.lineId}
                  className="rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-semibold text-foreground">
                        {customScoop.title[locale]}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {customScoop.description[locale]}
                      </p>
                      <p className="mt-2 text-sm font-medium text-accent">
                        {isArabic ? "السعر يحدد عبر واتساب" : "Price confirmed on WhatsApp"}
                      </p>
                    </div>
                    <Stepper
                      value={customScoop.quantity}
                      onIncrement={() =>
                        setCustomScoopQuantity(customScoop.lineId, customScoop.quantity + 1)
                      }
                      onDecrement={() =>
                        setCustomScoopQuantity(customScoop.lineId, customScoop.quantity - 1)
                      }
                    />
                  </div>
                </div>
              ))}

              {miniCookies.map((mc) => (
                <div
                  key={mc.lineId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-foreground">
                      Mini Cookies ({mc.qty} {isArabic ? "قطعة" : "pcs"})
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {mc.flavors.map((f) => f.name[locale]).join(" • ")}
                    </p>
                    <p className="mt-1 text-sm font-medium text-accent">{mc.price} DH</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLine(mc.lineId)}
                    aria-label={isArabic ? "إزالة" : "Remove"}
                    className="text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}

              {brookies.map((br) => (
                <div
                  key={br.lineId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-foreground">
                      Brookies &mdash; {br.optionName[locale]}
                    </p>
                    <p className="text-sm font-medium text-accent">
                      {br.quantity * br.unitPrice} DH
                    </p>
                  </div>
                  <Stepper
                    value={br.quantity}
                    onIncrement={() => setBrookieQuantity(br.lineId, br.quantity + 1)}
                    onDecrement={() => setBrookieQuantity(br.lineId, br.quantity - 1)}
                  />
                </div>
              ))}

              {cookieBites.map((cb) => (
                <div
                  key={cb.lineId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-foreground">
                      Cookie Bites (30 {isArabic ? "قطعة" : "pcs"})
                    </p>
                    <p className="text-xs text-muted-foreground">{cb.mixDescription[locale]}</p>
                    <p className="text-xs font-medium text-foreground/80">
                      {isArabic ? "الصوص: " : "Sauce: "}
                      {cb.sauceName[locale]}
                    </p>
                    <p className="mt-1 text-sm font-medium text-accent">
                      {cb.quantity * cb.unitPrice} DH
                    </p>
                  </div>
                  <Stepper
                    value={cb.quantity}
                    onIncrement={() => setCookieBitesQuantity(cb.lineId, cb.quantity + 1)}
                    onDecrement={() => setCookieBitesQuantity(cb.lineId, cb.quantity - 1)}
                  />
                </div>
              ))}

              {cupCookies.map((cc) => (
                <div
                  key={cc.lineId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-foreground">
                      Cup Cookies {cc.category === "classic" ? "Classic" : "Prestige"} ({cc.qty}{" "}
                      {isArabic ? "قطعة" : "pcs"})
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {cc.flavors.map((f) => f.name[locale]).join(" • ")}
                    </p>
                    <p className="mt-1 text-sm font-medium text-accent">{cc.price} DH</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLine(cc.lineId)}
                    aria-label={isArabic ? "إزالة" : "Remove"}
                    className="text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}

              {cookieCakes.map((ck) => (
                <div
                  key={ck.lineId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-foreground">
                      Cookie Cake — {ck.size.name[locale]}{" "}
                      {ck.option.id !== "none" ? `(${ck.option.name[locale]})` : ""}
                    </p>
                    <p className="text-sm font-medium text-accent">
                      {ck.quantity * ck.unitPrice} DH
                    </p>
                  </div>
                  <Stepper
                    value={ck.quantity}
                    onIncrement={() => setCookieCakeQuantity(ck.lineId, ck.quantity + 1)}
                    onDecrement={() => setCookieCakeQuantity(ck.lineId, ck.quantity - 1)}
                  />
                </div>
              ))}

              {cakeSlices.map((cs) => (
                <div
                  key={cs.lineId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-foreground">
                      {cs.slice.name[locale]}
                    </p>
                    <p className="text-sm font-medium text-accent">
                      {cs.quantity * cs.unitPrice} DH
                    </p>
                  </div>
                  <Stepper
                    value={cs.quantity}
                    onIncrement={() => setCakeSliceQuantity(cs.lineId, cs.quantity + 1)}
                    onDecrement={() => setCakeSliceQuantity(cs.lineId, cs.quantity - 1)}
                  />
                </div>
              ))}

              {cakes.map((c) => (
                <div
                  key={c.lineId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-foreground">
                      {c.cake.name[locale]}
                    </p>
                    <p className="text-sm font-medium text-accent">{c.quantity * c.unitPrice} DH</p>
                  </div>
                  <Stepper
                    value={c.quantity}
                    onIncrement={() => setCakeQuantity(c.lineId, c.quantity + 1)}
                    onDecrement={() => setCakeQuantity(c.lineId, c.quantity - 1)}
                  />
                </div>
              ))}

              {brownies.map((br) => (
                <div
                  key={br.lineId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-foreground">
                      {br.product.name[locale]}
                    </p>
                    <p className="text-sm font-medium text-accent">
                      {br.quantity * br.unitPrice} DH
                    </p>
                  </div>
                  <Stepper
                    value={br.quantity}
                    onIncrement={() => setBrownieQuantity(br.lineId, br.quantity + 1)}
                    onDecrement={() => setBrownieQuantity(br.lineId, br.quantity - 1)}
                  />
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-border p-4">
              <div className="flex items-center justify-between font-display text-lg font-bold text-foreground">
                <span>{isArabic ? "المجموع" : "Total"}</span>
                <span className="text-accent">
                  {customScoops.length > 0 && total === 0
                    ? isArabic
                      ? "يحدد عبر واتساب"
                      : "Confirmed on WhatsApp"
                    : `${total} DH`}
                </span>
              </div>
              <button
                type="button"
                disabled={count === 0}
                onClick={() => setCheckout(true)}
                className="w-full rounded-2xl bg-accent px-6 py-4 font-display text-base font-semibold text-accent-foreground shadow-warm transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none disabled:hover:scale-100"
              >
                {isArabic ? "إتمام الطلب" : "Checkout"}
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
