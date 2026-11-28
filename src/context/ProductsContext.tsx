import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { auth, db } from "@/lib/firebase";
import {
  DEFAULT_COOKIE_PRODUCTS,
  getCookie,
  mergeCookieCollections,
  mergeWithDefaultCookie,
  normalizeCookieInput,
  setCookieCache,
  type CookieFormInput,
} from "@/lib/products";
import cookieThumb from "@/assets/cookie-thumb.jpg";
import {
  onAuthStateChanged,
  type User,
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type FirestoreError,
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import type { Cookie } from "@/data/menu";

type ProductsContextValue = {
  products: Cookie[];
  remoteProducts: Cookie[];
  usingDefaults: boolean;
  loading: boolean;
  error: string | null;
  user: User | null;
  saveCookie: (input: CookieFormInput) => Promise<void>;
  deleteCookie: (id: string) => Promise<void>;
  toggleStock: (id: string, inStock: boolean) => Promise<void>;
  seedDefaults: () => Promise<void>;
};

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [legacyRemoteProducts, setLegacyRemoteProducts] = useState<Cookie[]>([]);
  const [usingDefaults, setUsingDefaults] = useState(true);
  const [legacyLoading, setLegacyLoading] = useState(true);
  const [legacyError, setLegacyError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const remoteProducts = useMemo(() => legacyRemoteProducts, [legacyRemoteProducts]);

  const products = useMemo(() => mergeCookieCollections(remoteProducts), [remoteProducts]);

  const loading = legacyLoading;
  const error = legacyError;

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });

    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const nextRemote = snapshot.docs
          .map((item) => {
            const data = item.data() as {
              section?: string;
              category?: Cookie["category"];
              name?: { ar?: string; en?: string };
              nameAr?: string;
              nameEn?: string;
              price?: number;
              pricePerPiece?: number;
              imageUrl?: string;
              inStock?: boolean;
            };
            if (data.section && data.section !== "cookies") {
              return null;
            }
            const normalizedCookie: Partial<Cookie> & { id: string } = {
              id: item.id,
              category: data.category ?? "classic",
              name: data.name ?? {
                ar: data.nameAr ?? item.id,
                en: data.nameEn ?? item.id,
              },
              pricePerPiece: data.pricePerPiece ?? data.price ?? 0,
              imageUrl: (data.imageUrl?.trim().startsWith("http") ? data.imageUrl.trim() : undefined) || undefined,
              inStock: data.inStock ?? true,
            };

            return mergeWithDefaultCookie(normalizedCookie);
          })
          .filter((item): item is Cookie => item !== null);

        setLegacyRemoteProducts(nextRemote);
        setUsingDefaults(nextRemote.length === 0);
        setLegacyLoading(false);
        setLegacyError(null);
      },
      (snapshotError: FirestoreError) => {
        setLegacyError(snapshotError.message);
        setLegacyLoading(false);
        setLegacyRemoteProducts([]);
        setUsingDefaults(true);
      },
    );

    return () => {
      unsubscribeAuth();
      unsubscribeProducts();
    };
  }, []);

  useEffect(() => {
    setUsingDefaults(remoteProducts.length === 0);
    setCookieCache(products);
  }, [products, remoteProducts.length]);

  const saveCookie = useCallback(async (input: CookieFormInput) => {
    const existingCookie = getCookie(input.id);
    const cookie = normalizeCookieInput({
      ...input,
      imageUrl: input.imageUrl?.trim() || existingCookie?.imageUrl || cookieThumb,
    });
    await setDoc(
      doc(db, "products", cookie.id),
      {
        ...cookie,
        section: "cookies",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }, []);

  const deleteCookie = useCallback(async (id: string) => {
    await deleteDoc(doc(db, "products", id));
  }, []);

  const toggleStock = useCallback(async (id: string, inStock: boolean) => {
    await updateDoc(doc(db, "products", id), {
      inStock,
      updatedAt: serverTimestamp(),
    });
  }, []);

  const seedDefaults = useCallback(async () => {
    const batch = writeBatch(db);
    DEFAULT_COOKIE_PRODUCTS.forEach((cookie) => {
      batch.set(doc(db, "products", cookie.id), {
        ...cookie,
        section: "cookies",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  }, []);

  const value = useMemo<ProductsContextValue>(
    () => ({
      products,
      remoteProducts,
      usingDefaults,
      loading,
      error,
      user,
      saveCookie,
      deleteCookie,
      toggleStock,
      seedDefaults,
    }),
    [
      deleteCookie,
      error,
      loading,
      products,
      remoteProducts,
      saveCookie,
      seedDefaults,
      toggleStock,
      usingDefaults,
      user,
    ],
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const context = useContext(ProductsContext);

  if (context) {
    return context;
  }

  return {
    products: DEFAULT_COOKIE_PRODUCTS,
    remoteProducts: [],
    usingDefaults: true,
    loading: true,
    error: null,
    user: null,
    saveCookie: async () => {},
    deleteCookie: async () => {},
    toggleStock: async () => {},
    seedDefaults: async () => {},
  };
}
