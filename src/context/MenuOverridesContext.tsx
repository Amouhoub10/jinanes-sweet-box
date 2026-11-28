/**
 * MenuOverridesContext
 *
 * Stores price and stock overrides for every product that is NOT a cookie
 * (those live in the `products` Firestore collection via ProductsContext).
 *
 * Firestore collection: `menu_overrides`
 * Each document: { id, price, inStock, updatedAt }
 *
 * Falls back to the static defaults from menu.ts when no Firestore document
 * exists for a given product.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type FirestoreError,
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import {
  BROWNIES_PRODUCTS,
  BROOKIE_OPTIONS,
  CAKE_SLICES,
  CAKES,
  COOKIE_BITES_PRICE,
  COOKIE_BITES_QTY,
  COOKIE_CAKE_SIZES,
  CUP_COOKIE_CLASSIC_TIERS,
  CUP_COOKIE_PRESTIGE_TIERS,
  MINI_COOKIE_TIERS,
  MINI_SCOP_PRICE,
  BOX_OPTIONS,
  type BrownieProduct,
  type BrookieOption,
  type CakeSlice,
  type Cake,
  type CookieCakeSize,
  type CupCookieClassicTier,
  type CupCookiePrestigeTier,
  type MiniCookieTier,
  type BoxOption,
} from "@/data/menu";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProductOverride = {
  id: string;
  price: number;
  inStock: boolean;
};

// ─── Resolved "live" product helpers ──────────────────────────────────────────

export type LiveBrownie = BrownieProduct & { inStock: boolean };
export type LiveBrookie = BrookieOption & { inStock: boolean };
export type LiveCakeSlice = CakeSlice & { inStock: boolean };
export type LiveCake = Cake & { inStock: boolean };
export type LiveMiniCookieTier = MiniCookieTier & { inStock: boolean };
export type LiveCupCookieClassicTier = CupCookieClassicTier & { inStock: boolean };
export type LiveCupPrestigeTier = CupCookiePrestigeTier & { inStock: boolean };
export type LiveCookieCakeSize = CookieCakeSize & { inStock: boolean };
export type LiveCookieBite = {
  id: "cookie-bites";
  price: number;
  qty: number;
  inStock: boolean;
};
export type LiveMiniScop = {
  id: "mini-scop";
  price: number;
  inStock: boolean;
};
export type LiveBoxOption = BoxOption & { inStock: boolean };

type MenuOverridesContextValue = {
  overrides: Record<string, ProductOverride>;
  loading: boolean;
  error: string | null;
  // resolved live products
  brownies: LiveBrownie[];
  brookies: LiveBrookie[];
  cakeSlices: LiveCakeSlice[];
  cakes: LiveCake[];
  miniCookieTiers: LiveMiniCookieTier[];
  cupClassicTiers: LiveCupCookieClassicTier[];
  cupPrestigeTiers: LiveCupPrestigeTier[];
  cookieCakeSizes: LiveCookieCakeSize[];
  cookieBite: LiveCookieBite;
  miniScop: LiveMiniScop;
  cookieBoxOptions: LiveBoxOption[];
  // mutations
  saveOverride: (id: string, price: number, inStock: boolean) => Promise<void>;
  toggleOverride: (id: string, currentInStock: boolean, currentPrice: number) => Promise<void>;
};

const MenuOverridesContext = createContext<MenuOverridesContextValue | null>(null);

// ─── Helper: resolve a product against its override ───────────────────────────

function resolved(id: string, defaultPrice: number, overrides: Record<string, ProductOverride>) {
  const o = overrides[id];
  return {
    price: o?.price ?? defaultPrice,
    inStock: o?.inStock ?? true,
  };
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function MenuOverridesProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Record<string, ProductOverride>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "menu_overrides"),
      (snap) => {
        const map: Record<string, ProductOverride> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as Partial<ProductOverride>;
          map[d.id] = { id: d.id, price: data.price ?? 0, inStock: data.inStock ?? true };
        });
        setOverrides(map);
        setLoading(false);
        setError(null);
      },
      (err: FirestoreError) => {
        setError(err.message);
        setLoading(false);
      },
    );
    return () => unsub();
  }, []);

  const saveOverride = useCallback(async (id: string, price: number, inStock: boolean) => {
    await setDoc(
      doc(db, "menu_overrides", id),
      { id, price, inStock, updatedAt: serverTimestamp() },
      { merge: true },
    );
  }, []);

  const toggleOverride = useCallback(
    async (id: string, currentInStock: boolean, currentPrice: number) => {
      const price = overrides[id]?.price ?? currentPrice;
      await setDoc(
        doc(db, "menu_overrides", id),
        { id, price, inStock: !currentInStock, updatedAt: serverTimestamp() },
        { merge: true },
      );
    },
    [overrides],
  );

  const value = useMemo<MenuOverridesContextValue>(() => {
    const r = (id: string, def: number) => resolved(id, def, overrides);

    const brownies: LiveBrownie[] = BROWNIES_PRODUCTS.map((b) => ({
      ...b,
      ...r(b.id, b.price),
    }));

    const brookies: LiveBrookie[] = BROOKIE_OPTIONS.map((b) => ({
      ...b,
      ...r(`brookie-${b.id}`, b.price),
    }));

    const cakeSlices: LiveCakeSlice[] = CAKE_SLICES.map((s) => ({
      ...s,
      ...r(s.id, s.price),
    }));

    const cakes: LiveCake[] = CAKES.map((c) => ({
      ...c,
      ...r(c.id, c.price),
    }));

    const miniCookieTiers: LiveMiniCookieTier[] = MINI_COOKIE_TIERS.map((t) => ({
      ...t,
      ...r(t.id, t.price),
    }));

    const cupClassicTiers: LiveCupCookieClassicTier[] = CUP_COOKIE_CLASSIC_TIERS.map((t) => ({
      ...t,
      ...r(t.id, t.price),
    }));

    const cupPrestigeTiers: LiveCupPrestigeTier[] = CUP_COOKIE_PRESTIGE_TIERS.map((t) => ({
      ...t,
      ...r(t.id, t.price),
    }));

    const cookieCakeSizes: LiveCookieCakeSize[] = COOKIE_CAKE_SIZES.map((s) => ({
      ...s,
      ...r(`cookie-cake-${s.id}`, s.basePrice),
    }));

    const cbRes = r("cookie-bites", COOKIE_BITES_PRICE);
    const cookieBite: LiveCookieBite = {
      id: "cookie-bites",
      price: cbRes.price,
      qty: COOKIE_BITES_QTY,
      inStock: cbRes.inStock,
    };

    const msRes = r("mini-scop", MINI_SCOP_PRICE);
    const miniScop: LiveMiniScop = {
      id: "mini-scop",
      price: msRes.price,
      inStock: msRes.inStock,
    };

    const cookieBoxOptions: LiveBoxOption[] = BOX_OPTIONS.map((b) => ({
      ...b,
      ...r(b.id, b.price),
    }));

    return {
      overrides,
      loading,
      error,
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
    };
  }, [overrides, loading, error, saveOverride, toggleOverride]);

  return <MenuOverridesContext.Provider value={value}>{children}</MenuOverridesContext.Provider>;
}

export function useMenuOverrides() {
  const ctx = useContext(MenuOverridesContext);
  if (!ctx) throw new Error("useMenuOverrides must be used within MenuOverridesProvider");
  return ctx;
}
