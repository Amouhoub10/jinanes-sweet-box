import { createFileRoute } from "@tanstack/react-router";

import { BrowniesSection } from "@/components/BrowniesSection";

const title = "Brownies | Jinane Sweets";
const description =
  "A wide selection of rich chocolate brownies in various sizes and flavors to satisfy every taste.";

export const Route = createFileRoute("/brownies")({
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
  component: BrowniesPage,
});

function BrowniesPage() {
  return (
    <div className="flex-1 bg-secondary/30">
      <BrowniesSection />
    </div>
  );
}
