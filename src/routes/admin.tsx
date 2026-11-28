import { useMemo, useState, type FormEvent, type ReactNode } from "react";

import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  LoaderCircle,
  LogOut,
  Package,
  Pencil,
  Shield,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { toast } from "sonner";

import { auth } from "@/lib/firebase";
import { type CookieFormInput } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";
import { useMenuOverrides } from "@/context/MenuOverridesContext";
import { useCatalogProducts } from "@/context/CatalogProductsContext";
import { useDeliveryFee } from "@/context/DeliveryFeeContext";
import {
  createCatalogProductId,
  getCatalogSectionLabel,
  type CatalogProductInput,
  type CatalogSection,
} from "@/lib/catalog-products";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import {
  COOKIES,
  MINI_COOKIES_IMAGES,
  CUP_COOKIES_IMAGE,
  CUP_COOKIES_PRESTIGE_IMAGE,
  COOKIE_CAKE_IMAGES,
  type Cookie,
} from "@/data/menu";

import cookieBitesImageSrc from "@/assets/menu/cookie_bites.png";
import miniScopImageSrc from "@/assets/menu/mini_scop.png";
import brookiesImageSrc from "@/assets/menu/brookies.png";

const title = "Admin | Jinane Sweets";
const description = "Manage product pricing and stock status.";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
    ],
  }),
  component: AdminPage,
});

// ─── Reusable inline price editor ────────────────────────────────────────────

function PriceEditor({
  currentPrice,
  onSave,
  allowZero = false,
}: {
  currentPrice: number;
  onSave: (price: number) => Promise<void>;
  allowZero?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(currentPrice));
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const price = Number(value);
    if (!Number.isFinite(price) || price < 0 || (!allowZero && price === 0)) {
      toast.error("Invalid price.");
      return;
    }
    setBusy(true);
    try {
      await onSave(price);
      toast.success("Price updated.");
      setEditing(false);
    } catch {
      toast.error("Could not save.");
    } finally {
      setBusy(false);
    }
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => {
          setValue(String(currentPrice));
          setEditing(true);
        }}
        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-sm font-bold text-foreground transition-colors hover:border-accent hover:text-accent"
      >
        <Pencil className="size-3" />
        {currentPrice} DH
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
      <input
        type="number"
        min={allowZero ? "0" : "1"}
        step="1"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-20 rounded-xl border border-accent bg-background px-2 py-1.5 text-sm font-bold text-foreground outline-none"
        autoFocus
      />
      <button
        type="submit"
        disabled={busy}
        className="flex size-7 items-center justify-center rounded-full bg-accent text-accent-foreground disabled:opacity-60"
      >
        {busy ? <LoaderCircle className="size-3 animate-spin" /> : <Check className="size-3" />}
      </button>
      <button
        type="button"
        onClick={() => setEditing(false)}
        className="flex size-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground"
      >
        <X className="size-3" />
      </button>
    </form>
  );
}

// ─── Reusable stock toggle ────────────────────────────────────────────────────

function StockToggle({ inStock, onToggle }: { inStock: boolean; onToggle: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const handle = async () => {
    setBusy(true);
    try {
      await onToggle();
      toast.success(inStock ? "Marked out of stock." : "Marked in stock.");
    } catch {
      toast.error("Could not update stock.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handle}
      disabled={busy}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
        inStock
          ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
          : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
      }`}
    >
      {busy && <LoaderCircle className="size-3 animate-spin" />}
      {inStock ? "Mark out of stock" : "Mark in stock"}
    </button>
  );
}

// ─── Generic product card ─────────────────────────────────────────────────────

function ProductCard({
  name,
  subName,
  price,
  inStock,
  image,
  label,
  onSavePrice,
  onToggleStock,
  onDelete,
}: {
  name: string;
  subName?: string;
  price: number;
  inStock: boolean;
  image?: string;
  label?: string;
  onSavePrice: (price: number) => Promise<void>;
  onToggleStock: () => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-background shadow-soft transition-all ${!inStock ? "border-rose-200 opacity-70" : "border-border"}`}
    >
      <div className="relative">
        {image ? (
          <img src={image} alt={name} loading="lazy" className="h-36 w-full object-cover" />
        ) : (
          <div className="flex h-36 items-center justify-center bg-secondary">
            <Package className="size-8 text-muted-foreground/40" />
          </div>
        )}
        {label && (
          <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-bold text-foreground backdrop-blur-sm">
            {label}
          </span>
        )}
        <span
          className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${inStock ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}
        >
          {inStock ? "In stock" : "Out of stock"}
        </span>
      </div>
      <div className="space-y-2 p-3">
        <h3 className="font-display text-sm font-bold text-foreground leading-tight">{name}</h3>
        {subName && <p className="text-xs text-muted-foreground">{subName}</p>}
        <PriceEditor currentPrice={price} onSave={onSavePrice} />
        <StockToggle inStock={inStock} onToggle={onToggleStock} />
        {onDelete && (
          <button
            type="button"
            onClick={() => void onDelete()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
          >
            <Trash2 className="size-3" />
            Delete
          </button>
        )}
      </div>
    </article>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <div className="mb-10">
      <div className="mb-4 flex items-center gap-3 border-b border-border pb-3">
        <h2 className="font-display text-xl font-bold text-foreground">{title}</h2>
        <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
          {count}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {children}
      </div>
    </div>
  );
}

function AddProductForm() {
  const { saveCatalogProduct } = useCatalogProducts();
  const [section, setSection] = useState<CatalogSection>("cookies");
  const [cookieCategory, setCookieCategory] = useState<"classic" | "special">("classic");
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [price, setPrice] = useState("0");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [inStock, setInStock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const reset = () => {
    setSection("cookies");
    setCookieCategory("classic");
    setNameAr("");
    setNameEn("");
    setDescriptionAr("");
    setDescriptionEn("");
    setPrice("0");
    setImageFile(null);
    setInStock(true);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);

    const parsedPrice = Number(price);
    if (!nameAr.trim() || !nameEn.trim()) {
      setMessage("Please add both Arabic and English names.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setMessage("Please enter a valid price.");
      return;
    }
    if (!imageFile) {
      setMessage("Please choose an image first.");
      return;
    }

    setBusy(true);
    try {
      const uploaded = await uploadImageToCloudinary(imageFile);
      await saveCatalogProduct({
        id: createCatalogProductId(section, nameEn),
        section,
        category: section === "cookies" ? cookieCategory : undefined,
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        descriptionAr: descriptionAr.trim() || undefined,
        descriptionEn: descriptionEn.trim() || undefined,
        price: parsedPrice,
        imageUrl: uploaded.secureUrl,
        inStock,
      });
      toast.success("Product saved to Firebase.");
      reset();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save the product.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[28px] border border-border bg-background p-6 shadow-soft md:p-7"
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Add product</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload the image, then save the product to your catalog.
          </p>
        </div>
        <div className="rounded-full border border-dashed border-accent/30 bg-accent/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Images + catalog
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">Section</span>
          <select
            value={section}
            onChange={(e) => setSection(e.target.value as CatalogSection)}
            className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent"
          >
            <option value="cookies">{getCatalogSectionLabel("cookies")}</option>
            <option value="brownies">{getCatalogSectionLabel("brownies")}</option>
            <option value="slices">{getCatalogSectionLabel("slices")}</option>
            <option value="cakes">{getCatalogSectionLabel("cakes")}</option>
          </select>
        </label>

        {section === "cookies" && (
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-foreground">Cookie category</span>
            <select
              value={cookieCategory}
              onChange={(e) => setCookieCategory(e.target.value as "classic" | "special")}
              className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent"
            >
              <option value="classic">Classic</option>
              <option value="special">Special</option>
            </select>
          </label>
        )}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">Name in Arabic</span>
          <input
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent"
            placeholder="اسم المنتج"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">Name in English</span>
          <input
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent"
            placeholder="Product name"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">
            Description in Arabic
          </span>
          <textarea
            value={descriptionAr}
            onChange={(e) => setDescriptionAr(e.target.value)}
            className="min-h-24 w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent"
            placeholder="اختياري"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">
            Description in English
          </span>
          <textarea
            value={descriptionEn}
            onChange={(e) => setDescriptionEn(e.target.value)}
            className="min-h-24 w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent"
            placeholder="Optional"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">Price</span>
          <input
            type="number"
            min="1"
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent"
            placeholder="0"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">Product image</span>
          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-4 py-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
              {imageFile ? (
                <ImageIcon className="size-5 text-accent" />
              ) : (
                <Upload className="size-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-xl file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:font-semibold file:text-accent-foreground hover:file:cursor-pointer"
                required
              />
              <p className="mt-2 truncate text-xs text-muted-foreground">
                {imageFile ? imageFile.name : "PNG, JPG, WEBP, or AVIF"}
              </p>
            </div>
          </div>
        </label>

        <label className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="size-4 rounded border-border text-accent focus:ring-accent"
          />
          <div>
            <span className="block text-sm font-medium text-foreground">In stock</span>
            <span className="block text-xs text-muted-foreground">
              Show this product as available.
            </span>
          </div>
        </label>
      </div>

      {message && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {message}
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3.5 font-display text-sm font-semibold text-accent-foreground shadow-warm transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
      >
        {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
        Save product
      </button>
    </form>
  );
}

function CustomCatalogSections() {
  const { bySection, deleteCatalogProduct, loading } = useCatalogProducts();
  const { saveCatalogProduct, toggleCatalogProductStock } = useCatalogProducts();

  const sections = useMemo(
    () =>
      (["brownies", "slices", "cakes"] as CatalogSection[])
        .map((section) => ({
          section,
          items: bySection[section],
        }))
        .filter(({ items }) => items.length > 0),
    [bySection],
  );

  if (loading) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        Loading custom products...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {sections.map(({ section, items }) => (
        <Section key={section} title={getCatalogSectionLabel(section)} count={items.length}>
          {items.map((item) => (
            <ProductCard
              key={item.id}
              name={item.nameEn}
              subName={item.nameAr}
              price={item.price}
              inStock={item.inStock}
              image={item.imageUrl}
              label={getCatalogSectionLabel(section)}
              onSavePrice={async (price) => {
                await saveCatalogProduct({
                  id: item.id,
                  section: item.section,
                  category: item.category,
                  nameAr: item.nameAr,
                  nameEn: item.nameEn,
                  descriptionAr: item.descriptionAr,
                  descriptionEn: item.descriptionEn,
                  price,
                  imageUrl: item.imageUrl,
                  inStock: item.inStock,
                  badgeAr: item.badgeAr,
                  badgeEn: item.badgeEn,
                });
              }}
              onToggleStock={() => toggleCatalogProductStock(item.id, !item.inStock)}
              onDelete={async () => {
                await deleteCatalogProduct(item.id);
              }}
            />
          ))}
        </Section>
      ))}
    </div>
  );
}

// ─── Admin page ───────────────────────────────────────────────────────────────

function AdminPage() {
  const {
    products,
    loading: cookiesLoading,
    user,
    saveCookie,
    deleteCookie,
    toggleStock: toggleCookieStock,
  } = useProducts();
  const { products: catalogProducts, loading: catalogLoading } = useCatalogProducts();
  const { deliveryFee, saveDeliveryFee } = useDeliveryFee();
  const {
    loading: overridesLoading,
    brownies,
    brookies,
    cakeSlices,
    cakes,
    miniCookieTiers,
    cupClassicTiers,
    cupPrestigeTiers,
    cookieCakeSizes,
    cookieBite,
    miniScop,
    cookieBoxOptions,
    saveOverride,
    toggleOverride,
  } = useMenuOverrides();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loading = cookiesLoading || overridesLoading || catalogLoading;

  // Use the live merged cookie list so newly added cookies appear immediately.
  const allCookies: Cookie[] = products;
  const classicCookies = allCookies.filter((c) => c.category === "classic");
  const specialCookies = allCookies.filter((c) => c.category === "special");
  const defaultCookieIds = new Set(COOKIES.map((cookie) => cookie.id));

  // Cookie price/stock handlers
  const cookieSavePrice = async (cookie: Cookie, price: number) => {
    const payload: CookieFormInput = {
      id: cookie.id,
      category: cookie.category,
      nameAr: cookie.name.ar,
      nameEn: cookie.name.en,
      pricePerPiece: price,
      inStock: cookie.inStock,
    };
    await saveCookie(payload);
  };

  const handleSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      toast.success("Signed in.");
      setPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    toast.success("Signed out.");
  };

  // ── Login screen ────────────────────────────────────────────────────────────
  if (!user) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-[radial-gradient(circle_at_top,_rgba(194,41,107,0.12),_transparent_40%),linear-gradient(180deg,_#fff8f0,_#fdf6ec)] px-4 py-10">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[28px] border border-border bg-background/85 p-8 shadow-soft backdrop-blur">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              <Shield className="size-3.5" /> Admin access
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold text-foreground md:text-5xl">
              Product control panel
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
              Sign in to manage pricing and stock status for every product — cookies, brownies, mini
              scop, brookies, cookie bites, cup cookies, cookie cakes, slices, and cakes.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                "All categories in one view",
                "Inline price editing",
                "One-click stock toggle",
                "Firebase sync in real time",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-border bg-card p-4 text-sm text-foreground shadow-soft"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSignIn}
            className="rounded-[28px] border border-border bg-background p-8 shadow-soft"
          >
            <h2 className="font-display text-2xl font-bold text-foreground">Sign in</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Use your Firebase Authentication credentials.
            </p>
            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-foreground">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent"
                  placeholder="admin@example.com"
                  autoComplete="email"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-foreground">Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </label>
            </div>
            {authError && (
              <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {authError}
              </div>
            )}
            <button
              type="submit"
              disabled={authBusy}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3.5 font-display text-sm font-semibold text-accent-foreground shadow-warm transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {authBusy ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <LogOut className="size-4 rotate-180" />
              )}
              Sign in
            </button>
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-accent"
            >
              <ArrowLeft className="size-4" /> Back to website
            </Link>
          </form>
        </div>
      </div>
    );
  }

  // ── Dashboard ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[radial-gradient(circle_at_top,_rgba(194,41,107,0.10),_transparent_42%),linear-gradient(180deg,_#fff8f0,_#fdf6ec)] px-4 py-8 md:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 rounded-[28px] border border-border bg-background/90 p-6 shadow-soft backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              <Shield className="size-3.5" /> Product admin
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-foreground md:text-4xl">
              Manage all products
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Click any price to edit it inline. Toggle stock status with one click. All changes
              sync instantly.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <ArrowLeft className="size-4" /> Back home
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-foreground px-4 py-3 text-sm font-semibold text-background transition-colors hover:opacity-90"
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </div>

        <div className="mb-8">
          <AddProductForm />
        </div>

        <section className="mb-8 flex flex-col gap-3 rounded-2xl border border-border bg-background p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">Delivery fee</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Set the amount added to delivery orders. This value syncs from Firebase to checkout.
            </p>
          </div>
          <PriceEditor currentPrice={deliveryFee} onSave={saveDeliveryFee} allowZero />
        </section>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-6">
          {[
            { label: "Classic cookies", value: classicCookies.length },
            { label: "Special cookies", value: specialCookies.length },
            { label: "Brownies", value: brownies.length },
            { label: "Brookies / Scops", value: brookies.length + 2 },
            { label: "Cakes + Slices", value: cakes.length + cakeSlices.length },
            { label: "Custom products", value: catalogProducts.length },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-border bg-background p-4 shadow-soft"
            >
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="mt-1 font-display text-3xl font-bold text-foreground">{s.value}</p>
            </div>
          ))}
        </div>

        {loading && (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            <LoaderCircle className="mx-auto mb-3 size-6 animate-spin text-accent" />
            Loading products from Firebase…
          </div>
        )}

        {!loading && (
          <>
            {/* ── Classic Cookies ────────────────────────────────────────── */}
            <Section title="Classic Cookies" count={classicCookies.length}>
              {classicCookies.map((cookie) => (
                <ProductCard
                  key={cookie.id}
                  name={cookie.name.en}
                  subName={cookie.name.ar}
                  price={cookie.pricePerPiece}
                  inStock={cookie.inStock}
                  image={cookie.imageUrl}
                  label={defaultCookieIds.has(cookie.id) ? "Classic" : "Custom"}
                  onSavePrice={(p) => cookieSavePrice(cookie, p)}
                  onToggleStock={() => toggleCookieStock(cookie.id, !cookie.inStock)}
                  onDelete={
                    defaultCookieIds.has(cookie.id)
                      ? undefined
                      : async () => {
                          await deleteCookie(cookie.id);
                        }
                  }
                />
              ))}
            </Section>

            {/* ── Special Cookies ────────────────────────────────────────── */}
            <Section title="Special Cookies" count={specialCookies.length}>
              {specialCookies.map((cookie) => (
                <ProductCard
                  key={cookie.id}
                  name={cookie.name.en}
                  subName={cookie.name.ar}
                  price={cookie.pricePerPiece}
                  inStock={cookie.inStock}
                  image={cookie.imageUrl}
                  label={defaultCookieIds.has(cookie.id) ? "Special" : "Custom"}
                  onSavePrice={(p) => cookieSavePrice(cookie, p)}
                  onToggleStock={() => toggleCookieStock(cookie.id, !cookie.inStock)}
                  onDelete={
                    defaultCookieIds.has(cookie.id)
                      ? undefined
                      : async () => {
                          await deleteCookie(cookie.id);
                        }
                  }
                />
              ))}
            </Section>

            {/* ── Mini Scop ──────────────────────────────────────────────── */}
            <Section title="Mini Scop" count={1}>
              <ProductCard
                name="Mini Scop"
                subName="ميني سكوب — price per piece"
                price={miniScop.price}
                inStock={miniScop.inStock}
                image={miniScopImageSrc}
                onSavePrice={(p) => saveOverride("mini-scop", p, miniScop.inStock)}
                onToggleStock={() => toggleOverride("mini-scop", miniScop.inStock, miniScop.price)}
              />
            </Section>

            {/* ── Brookies ───────────────────────────────────────────────── */}
            <Section title="Brookies" count={brookies.length}>
              {brookies.map((b) => (
                <ProductCard
                  key={b.id}
                  name={b.name.en}
                  subName={b.name.ar}
                  price={b.price}
                  inStock={b.inStock}
                  image={brookiesImageSrc}
                  onSavePrice={(p) => saveOverride(`brookie-${b.id}`, p, b.inStock)}
                  onToggleStock={() => toggleOverride(`brookie-${b.id}`, b.inStock, b.price)}
                />
              ))}
            </Section>

            {/* ── Cookie Bites ───────────────────────────────────────────── */}
            <Section title="Cookie Bites" count={1}>
              <ProductCard
                name={`Cookie Bites (${cookieBite.qty} pcs)`}
                subName="كوكي بايتس — price per box"
                price={cookieBite.price}
                inStock={cookieBite.inStock}
                image={cookieBitesImageSrc}
                onSavePrice={(p) => saveOverride("cookie-bites", p, cookieBite.inStock)}
                onToggleStock={() =>
                  toggleOverride("cookie-bites", cookieBite.inStock, cookieBite.price)
                }
              />
            </Section>

            {/* ── Mini Cookies (by tier) ─────────────────────────────────── */}
            <Section title="Mini Cookies" count={miniCookieTiers.length}>
              {miniCookieTiers.map((t) => (
                <ProductCard
                  key={t.id}
                  name={`${t.qty} Mini Cookies`}
                  subName={`${t.flavorCount} flavors — ${t.cookiesPerFlavor} pcs/flavor`}
                  price={t.price}
                  inStock={t.inStock}
                  image={MINI_COOKIES_IMAGES[0]}
                  onSavePrice={(p) => saveOverride(t.id, p, t.inStock)}
                  onToggleStock={() => toggleOverride(t.id, t.inStock, t.price)}
                />
              ))}
            </Section>

            {/* ── Cup Cookies Classic (by tier) ──────────────────────────── */}
            <Section title="Cup Cookies — Classic" count={cupClassicTiers.length}>
              {cupClassicTiers.map((t) => (
                <ProductCard
                  key={t.id}
                  name={`Classic Cup Cookies ×${t.qty}`}
                  subName="كوب كوكيز كلاسيك"
                  price={t.price}
                  inStock={t.inStock}
                  image={CUP_COOKIES_IMAGE}
                  onSavePrice={(p) => saveOverride(t.id, p, t.inStock)}
                  onToggleStock={() => toggleOverride(t.id, t.inStock, t.price)}
                />
              ))}
            </Section>

            {/* ── Cup Cookies Prestige (by tier) ─────────────────────────── */}
            <Section title="Cup Cookies — Prestige" count={cupPrestigeTiers.length}>
              {cupPrestigeTiers.map((t) => (
                <ProductCard
                  key={t.id}
                  name={`Prestige Cup Cookies ×${t.qty}`}
                  subName="كوب كوكيز بريستيج"
                  price={t.price}
                  inStock={t.inStock}
                  image={CUP_COOKIES_PRESTIGE_IMAGE}
                  onSavePrice={(p) => saveOverride(t.id, p, t.inStock)}
                  onToggleStock={() => toggleOverride(t.id, t.inStock, t.price)}
                />
              ))}
            </Section>

            {/* ── Cookie Cakes (by size) ─────────────────────────────────── */}
            <Section title="Cookie Cakes" count={cookieCakeSizes.length}>
              {cookieCakeSizes.map((s) => (
                <ProductCard
                  key={s.id}
                  name={`Cookie Cake — ${s.name.en}`}
                  subName={s.name.ar}
                  price={s.price}
                  inStock={s.inStock}
                  image={COOKIE_CAKE_IMAGES[0]}
                  onSavePrice={(p) => saveOverride(`cookie-cake-${s.id}`, p, s.inStock)}
                  onToggleStock={() => toggleOverride(`cookie-cake-${s.id}`, s.inStock, s.price)}
                />
              ))}
            </Section>

            {/* ── Brownies ───────────────────────────────────────────────── */}
            <Section title="Brownies" count={brownies.length}>
              {brownies.map((b) => (
                <ProductCard
                  key={b.id}
                  name={b.name.en}
                  subName={b.name.ar}
                  price={b.price}
                  inStock={b.inStock}
                  image={b.images[0]}
                  onSavePrice={(p) => saveOverride(b.id, p, b.inStock)}
                  onToggleStock={() => toggleOverride(b.id, b.inStock, b.price)}
                />
              ))}
            </Section>

            {/* ── Cake Slices ────────────────────────────────────────────── */}
            <Section title="Cake Slices" count={cakeSlices.length}>
              {cakeSlices.map((s) => (
                <ProductCard
                  key={s.id}
                  name={s.name.en}
                  subName={s.name.ar}
                  price={s.price}
                  inStock={s.inStock}
                  image={s.image}
                  onSavePrice={(p) => saveOverride(s.id, p, s.inStock)}
                  onToggleStock={() => toggleOverride(s.id, s.inStock, s.price)}
                />
              ))}
            </Section>

            {/* ── Cakes ──────────────────────────────────────────────────── */}
            <Section title="Cakes" count={cakes.length}>
              {cakes.map((c) => (
                <ProductCard
                  key={c.id}
                  name={c.name.en}
                  subName={c.name.ar}
                  price={c.price}
                  inStock={c.inStock}
                  image={c.image}
                  onSavePrice={(p) => saveOverride(c.id, p, c.inStock)}
                  onToggleStock={() => toggleOverride(c.id, c.inStock, c.price)}
                />
              ))}
            </Section>

            {/* ── Cookie Boxes ─────────────────────────────────────────────── */}
            <Section title="Cookie Boxes" count={cookieBoxOptions.length}>
              {cookieBoxOptions.map((b) => (
                <ProductCard
                  key={b.id}
                  name={`Cookie Box`}
                  subName={`${b.pieces} pieces`}
                  price={b.price}
                  inStock={b.inStock}
                  image={MINI_COOKIES_IMAGES[0]} // Or any relevant cookie box image
                  onSavePrice={(p) => saveOverride(b.id, p, b.inStock)}
                  onToggleStock={() => toggleOverride(b.id, b.inStock, b.price)}
                />
              ))}
            </Section>

            <div className="mt-10">
              <CustomCatalogSections />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
