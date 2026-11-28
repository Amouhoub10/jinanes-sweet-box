import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  HeadContent,
  Link,
  Outlet,
  createRootRouteWithContext,
  useRouter,
} from "@tanstack/react-router";

import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { CartProvider } from "@/context/CartContext";
import { CatalogProductsProvider } from "@/context/CatalogProductsContext";
import { ProductsProvider } from "@/context/ProductsContext";
import { MenuOverridesProvider } from "@/context/MenuOverridesContext";
import { DeliveryFeeProvider } from "@/context/DeliveryFeeContext";
import { Toaster } from "@/components/ui/sonner";
import { useLanguage } from "@/context/LanguageContext";

function NotFoundComponent() {
  const { isArabic } = useLanguage();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          {isArabic ? "الصفحة غير موجودة" : "Page not found"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {isArabic
            ? "الصفحة التي تبحثين عنها غير موجودة أو تم نقلها."
            : "The page you are looking for does not exist or has been moved."}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {isArabic ? "العودة للرئيسية" : "Go home"}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const { isArabic } = useLanguage();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {isArabic ? "هذه الصفحة لم تُحمّل" : "This page did not load"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isArabic
            ? "حدث خطأ من جهتنا. يمكنكِ إعادة المحاولة أو الرجوع إلى الصفحة الرئيسية."
            : "Something went wrong on our end. You can try refreshing or head back home."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {isArabic ? "حاولي مجددًا" : "Try again"}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {isArabic ? "العودة للرئيسية" : "Go home"}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Jinane Sweets - Artisan cookies in Tangier" },
      {
        name: "description",
        content:
          "Handmade cookies in Tangier. Build a box, order by piece, or send a custom request.",
      },
      { name: "author", content: "Jinane Sweets" },
      { property: "og:title", content: "Jinane Sweets - Artisan cookies in Tangier" },
      {
        property: "og:description",
        content:
          "Handmade cookies in Tangier. Build a box, order by piece, or send a custom request.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap",
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <CatalogProductsProvider>
        <ProductsProvider>
          <MenuOverridesProvider>
            <DeliveryFeeProvider>
              <CartProvider>
                <HeadContent />
                <Navbar />
                <main className="min-h-screen bg-background">
                  <Outlet />
                </main>
                <Footer />
                <CartDrawer />
                <Toaster position="top-center" />
              </CartProvider>
            </DeliveryFeeProvider>
          </MenuOverridesProvider>
        </ProductsProvider>
      </CatalogProductsProvider>
    </QueryClientProvider>
  );
}
