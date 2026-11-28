import { createFileRoute } from "@tanstack/react-router";

import { MiniScopPage } from "@/components/MiniScopSection";
import { useLanguage } from "@/context/LanguageContext";

const title = "Mini Scop | Jinane Sweets";
const description = "Mini Scop flavors, sizes, and the custom flavor picker.";

export const Route = createFileRoute("/mini-scop")({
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
  component: MiniScopPage,
});

// Use the composed `MiniScopPage` from the component file which includes
// the mini scop, classic custom scoop, and big scop sections.
