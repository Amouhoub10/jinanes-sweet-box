import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import cookieThumb from "@/assets/cookie-thumb.jpg";
import { db } from "@/lib/firebase";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type FirestoreError,
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import {
  sortCatalogProducts,
  normalizeCatalogProductInput,
  toFirestoreCatalogProduct,
  type CatalogProduct,
  type CatalogProductInput,
  type CatalogSection,
} from "@/lib/catalog-products";

type CatalogProductsContextValue = {
  products: CatalogProduct[];
  loading: boolean;
  error: string | null;
  bySection: Record<CatalogSection, CatalogProduct[]>;
  saveCatalogProduct: (input: CatalogProductInput) => Promise<void>;
  deleteCatalogProduct: (id: string) => Promise<void>;
  toggleCatalogProductStock: (id: string, inStock: boolean) => Promise<void>;
};

const CatalogProductsContext = createContext<CatalogProductsContextValue | null>(null);

export function CatalogProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const nextProducts = snapshot.docs
          .map((item) => {
            const data = item.data() as {
              section?: string;
              category?: CatalogProduct["category"];
              name?: { ar?: string; en?: string };
              nameAr?: string;
              nameEn?: string;
              price?: number;
              pricePerPiece?: number;
              imageUrl?: string;
              inStock?: boolean;
              descriptionAr?: string;
              descriptionEn?: string;
              badgeAr?: string;
              badgeEn?: string;
            };
            if (!data.section) {
              return null;
            }

            return normalizeCatalogProductInput({
              id: item.id,
              section: data.section as CatalogSection,
              category: data.category,
              nameAr: data.nameAr ?? data.name?.ar ?? item.id,
              nameEn: data.nameEn ?? data.name?.en ?? item.id,
              price: data.pricePerPiece ?? data.price ?? 0,
              imageUrl: (data.imageUrl?.trim().startsWith("http") ? data.imageUrl.trim() : "") || cookieThumb,
              inStock: data.inStock ?? true,
              descriptionAr: data.descriptionAr,
              descriptionEn: data.descriptionEn,
              badgeAr: data.badgeAr,
              badgeEn: data.badgeEn,
            });
          })
          .filter((item): item is CatalogProduct => item !== null);

        setProducts(sortCatalogProducts(nextProducts));
        setLoading(false);
        setError(null);
      },
      (snapshotError: FirestoreError) => {
        setError(snapshotError.message);
        setLoading(false);
        setProducts([]);
      },
    );

    return () => unsubscribe();
  }, []);

  const saveCatalogProduct = async (input: CatalogProductInput) => {
    const product = normalizeCatalogProductInput(input);
    await setDoc(
      doc(db, "products", product.id),
      {
        ...toFirestoreCatalogProduct(product),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  };

  const deleteCatalogProduct = async (id: string) => {
    await deleteDoc(doc(db, "products", id));
  };

  const toggleCatalogProductStock = async (id: string, inStock: boolean) => {
    await updateDoc(doc(db, "products", id), {
      inStock,
      updatedAt: serverTimestamp(),
    });
  };

  const bySection = useMemo<Record<CatalogSection, CatalogProduct[]>>(
    () => ({
      cookies: products.filter((product) => product.section === "cookies"),
      brownies: products.filter((product) => product.section === "brownies"),
      slices: products.filter((product) => product.section === "slices"),
      cakes: products.filter((product) => product.section === "cakes"),
    }),
    [products],
  );

  const value = useMemo<CatalogProductsContextValue>(
    () => ({
      products,
      loading,
      error,
      bySection,
      saveCatalogProduct,
      deleteCatalogProduct,
      toggleCatalogProductStock,
    }),
    [bySection, error, loading, products],
  );

  return (
    <CatalogProductsContext.Provider value={value}>{children}</CatalogProductsContext.Provider>
  );
}

export function useCatalogProducts() {
  const context = useContext(CatalogProductsContext);
  if (!context) {
    throw new Error("useCatalogProducts must be used within a CatalogProductsProvider");
  }
  return context;
}
