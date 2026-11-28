import { createFileRoute } from "@tanstack/react-router";

import { ALaCarte } from "@/components/ALaCarte";
import { BoxBuilder } from "@/components/BoxBuilder";
import { CookieBitesSection } from "@/components/CookieBitesSection";
import { CupCookiesSection } from "@/components/CupCookiesSection";
import { Hero } from "@/components/Hero";
import { MiniCookiesSection } from "@/components/MiniCookiesSection";

const title = "Cookies | Jinane Sweets";
const description = "Cookies in boxes, by piece, and mini cookies, all on one page.";

export const Route = createFileRoute("/")({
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
  component: CookiesPage,
});

function CookiesPage() {
  return (
    <>
      <Hero />
      <BoxBuilder />
      <CookieBitesSection />
      <MiniCookiesSection />
      <CupCookiesSection />
      <ALaCarte />
    </>
  );
}
