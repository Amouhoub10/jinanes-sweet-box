import { createFileRoute } from "@tanstack/react-router";

import { OthersSection } from "@/components/OthersSection";

const title = "Cakes & More | Jinane Sweets";
const description =
  "Cookie cakes, cake slices and whole cakes — handcrafted with love by Jinane Sweets.";

export const Route = createFileRoute("/others")({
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
  component: OthersPage,
});

function OthersPage() {
  return <OthersSection />;
}
