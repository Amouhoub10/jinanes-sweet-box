import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  COOKIE_BITES_PRICE,
  MINI_SCOP_PRICE,
  type BoxOption,
  type CookieCakeSize,
  type CookieCakeOption,
  type CakeSlice,
  type Cake,
  type BrownieProduct,
} from "@/data/menu";
import { getCookie } from "@/lib/products";

export type BoxLine = {
  kind: "box";
  lineId: string;
  boxId: string;
  pieces: number;
  price: number;
  /** cookieId -> quantity */
  contents: Record<string, number>;
};

export type ItemLine = {
  kind: "item";
  lineId: string;
  cookieId: string;
  quantity: number;
  unitPrice: number;
};

export type ScopLine = {
  kind: "scop";
  lineId: string;
  flavorId: string;
  flavorName: { ar: string; en: string };
  quantity: number;
  unitPrice: number;
};

export type CustomScoopLine = {
  kind: "custom-scoop";
  lineId: string;
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  quantity: number;
  unitPrice: number;
};

export type MiniCookieLine = {
  kind: "mini-cookie";
  lineId: string;
  flavors: { id: string; name: { ar: string; en: string } }[];
  tierId: string;
  qty: number;
  price: number;
};

export type BrookieLine = {
  kind: "brookie";
  lineId: string;
  optionId: "none" | "kinder" | "nutella";
  optionName: { ar: string; en: string };
  quantity: number;
  unitPrice: number;
};

export type CookieBiteLine = {
  kind: "cookie-bite";
  lineId: string;
  mixDescription: { ar: string; en: string };
  sauceName: { ar: string; en: string };
  quantity: number;
  unitPrice: number;
};

export type CupCookieLine = {
  kind: "cup-cookie";
  lineId: string;
  category: "classic" | "prestige";
  flavors: { id: string; name: { ar: string; en: string } }[];
  tierId: string;
  qty: number;
  price: number;
};

export type CookieCakeLine = {
  kind: "cookie-cake";
  lineId: string;
  size: CookieCakeSize;
  option: CookieCakeOption;
  quantity: number;
  unitPrice: number;
};

export type CakeSliceLine = {
  kind: "cake-slice";
  lineId: string;
  slice: CakeSlice;
  quantity: number;
  unitPrice: number;
};

export type CakeLine = {
  kind: "cake";
  lineId: string;
  cake: Cake;
  quantity: number;
  unitPrice: number;
};

export type BrownieLine = {
  kind: "brownie";
  lineId: string;
  product: BrownieProduct;
  quantity: number;
  unitPrice: number;
};

export type CartLine =
  | BoxLine
  | ItemLine
  | ScopLine
  | CustomScoopLine
  | MiniCookieLine
  | BrookieLine
  | CookieBiteLine
  | CupCookieLine
  | CookieCakeLine
  | CakeSliceLine
  | CakeLine
  | BrownieLine;

type CartContextValue = {
  lines: CartLine[];
  boxes: BoxLine[];
  items: ItemLine[];
  scops: ScopLine[];
  customScoops: CustomScoopLine[];
  miniCookies: MiniCookieLine[];
  brookies: BrookieLine[];
  cookieBites: CookieBiteLine[];
  cupCookies: CupCookieLine[];
  cookieCakes: CookieCakeLine[];
  cakeSlices: CakeSliceLine[];
  cakes: CakeLine[];
  brownies: BrownieLine[];
  total: number;
  count: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addBox: (box: BoxOption, contents: Record<string, number>) => void;
  addItem: (cookieId: string, quantity?: number) => void;
  setItemQuantity: (cookieId: string, quantity: number) => void;
  addScop: (
    flavorId: string,
    flavorName: { ar: string; en: string },
    price: number,
    quantity?: number,
  ) => void;
  setScopQuantity: (lineId: string, quantity: number) => void;
  addCustomScoop: (
    title: { ar: string; en: string },
    description: { ar: string; en: string },
    quantity?: number,
  ) => void;
  setCustomScoopQuantity: (lineId: string, quantity: number) => void;
  addMiniCookies: (
    flavors: { id: string; name: { ar: string; en: string } }[],
    tierId: string,
    qty: number,
    price: number,
  ) => void;
  addBrookie: (
    optionId: "none" | "kinder" | "nutella",
    optionName: { ar: string; en: string },
    price: number,
    quantity?: number,
  ) => void;
  setBrookieQuantity: (lineId: string, quantity: number) => void;
  addCookieBites: (
    mixDescription: { ar: string; en: string },
    sauceName: { ar: string; en: string },
    price: number,
    quantity?: number,
  ) => void;
  setCookieBitesQuantity: (lineId: string, quantity: number) => void;
  addCupCookies: (
    category: "classic" | "prestige",
    flavors: { id: string; name: { ar: string; en: string } }[],
    tierId: string,
    qty: number,
    price: number,
  ) => void;
  addCookieCake: (size: CookieCakeSize, option: CookieCakeOption, quantity?: number) => void;
  setCookieCakeQuantity: (lineId: string, quantity: number) => void;
  addCakeSlice: (slice: CakeSlice, quantity?: number) => void;
  setCakeSliceQuantity: (lineId: string, quantity: number) => void;
  addCake: (cake: Cake, quantity?: number) => void;
  setCakeQuantity: (lineId: string, quantity: number) => void;
  addBrownie: (product: BrownieProduct, quantity?: number) => void;
  setBrownieQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const uid = () => Math.random().toString(36).slice(2, 10);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addBox = useCallback((box: BoxOption, contents: Record<string, number>) => {
    setLines((prev) => [
      ...prev,
      { kind: "box", lineId: uid(), boxId: box.id, pieces: box.pieces, price: box.price, contents },
    ]);
  }, []);

  const addItem = useCallback((cookieId: string, quantity = 1) => {
    const cookie = getCookie(cookieId);
    if (!cookie) return;
    setLines((prev) => {
      const existing = prev.find((l) => l.kind === "item" && l.cookieId === cookieId) as
        ItemLine | undefined;
      if (existing) {
        return prev.map((l) =>
          l.lineId === existing.lineId
            ? { ...existing, quantity: existing.quantity + quantity }
            : l,
        );
      }
      return [
        ...prev,
        { kind: "item", lineId: uid(), cookieId, quantity, unitPrice: cookie.pricePerPiece },
      ];
    });
  }, []);

  const addScop = useCallback(
    (flavorId: string, flavorName: { ar: string; en: string }, price: number, quantity = 1) => {
      setLines((prev) => {
        const existing = prev.find((l) => l.kind === "scop" && l.flavorId === flavorId) as
          ScopLine | undefined;
        if (existing) {
          return prev.map((l) =>
            l.lineId === existing.lineId
              ? { ...existing, quantity: existing.quantity + quantity }
              : l,
          );
        }
        return [
          ...prev,
          { kind: "scop", lineId: uid(), flavorId, flavorName, quantity, unitPrice: price },
        ];
      });
    },
    [],
  );

  const setScopQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.lineId !== lineId);
      return prev.map((l) => (l.kind === "scop" && l.lineId === lineId ? { ...l, quantity } : l));
    });
  }, []);

  const addCustomScoop = useCallback(
    (title: { ar: string; en: string }, description: { ar: string; en: string }, quantity = 1) => {
      setLines((prev) => {
        const existing = prev.find((l) => l.kind === "custom-scoop") as CustomScoopLine | undefined;
        if (existing) {
          return prev.map((l) =>
            l.lineId === existing.lineId
              ? { ...existing, quantity: existing.quantity + quantity }
              : l,
          );
        }
        return [
          ...prev,
          {
            kind: "custom-scoop",
            lineId: uid(),
            title,
            description,
            quantity,
            unitPrice: 0,
          },
        ];
      });
    },
    [],
  );

  const setCustomScoopQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.lineId !== lineId);
      return prev.map((l) =>
        l.kind === "custom-scoop" && l.lineId === lineId ? { ...l, quantity } : l,
      );
    });
  }, []);

  const addMiniCookies = useCallback(
    (
      flavors: { id: string; name: { ar: string; en: string } }[],
      tierId: string,
      qty: number,
      price: number,
    ) => {
      setLines((prev) => [
        ...prev,
        { kind: "mini-cookie", lineId: uid(), flavors, tierId, qty, price },
      ]);
    },
    [],
  );

  const addCupCookies = useCallback(
    (
      category: "classic" | "prestige",
      flavors: { id: string; name: { ar: string; en: string } }[],
      tierId: string,
      qty: number,
      price: number,
    ) => {
      setLines((prev) => [
        ...prev,
        { kind: "cup-cookie", lineId: uid(), category, flavors, tierId, qty, price },
      ]);
    },
    [],
  );

  const addBrookie = useCallback(
    (
      optionId: "none" | "kinder" | "nutella",
      optionName: { ar: string; en: string },
      price: number,
      quantity = 1,
    ) => {
      setLines((prev) => {
        const existing = prev.find((l) => l.kind === "brookie" && l.optionId === optionId) as
          BrookieLine | undefined;
        if (existing) {
          return prev.map((l) =>
            l.lineId === existing.lineId
              ? { ...existing, quantity: existing.quantity + quantity }
              : l,
          );
        }
        return [
          ...prev,
          {
            kind: "brookie",
            lineId: uid(),
            optionId,
            optionName,
            quantity,
            unitPrice: price,
          },
        ];
      });
    },
    [],
  );

  const setBrookieQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.lineId !== lineId);
      return prev.map((l) =>
        l.kind === "brookie" && l.lineId === lineId ? { ...l, quantity } : l,
      );
    });
  }, []);

  const addCookieBites = useCallback(
    (
      mixDescription: { ar: string; en: string },
      sauceName: { ar: string; en: string },
      price: number,
      quantity = 1,
    ) => {
      setLines((prev) => {
        const existing = prev.find(
          (l) =>
            l.kind === "cookie-bite" &&
            l.mixDescription.en === mixDescription.en &&
            l.sauceName.en === sauceName.en,
        ) as CookieBiteLine | undefined;
        if (existing) {
          return prev.map((l) =>
            l.lineId === existing.lineId
              ? { ...existing, quantity: existing.quantity + quantity }
              : l,
          );
        }
        return [
          ...prev,
          {
            kind: "cookie-bite",
            lineId: uid(),
            mixDescription,
            sauceName,
            quantity,
            unitPrice: price,
          },
        ];
      });
    },
    [],
  );

  const setCookieBitesQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.lineId !== lineId);
      return prev.map((l) =>
        l.kind === "cookie-bite" && l.lineId === lineId ? { ...l, quantity } : l,
      );
    });
  }, []);

  const addCookieCake = useCallback(
    (size: CookieCakeSize, option: CookieCakeOption, quantity = 1) => {
      setLines((prev) => {
        const existing = prev.find(
          (l) => l.kind === "cookie-cake" && l.size.id === size.id && l.option.id === option.id,
        ) as CookieCakeLine | undefined;
        const unitPrice = size.basePrice + option.extra;
        if (existing) {
          return prev.map((l) =>
            l.lineId === existing.lineId
              ? { ...existing, quantity: existing.quantity + quantity }
              : l,
          );
        }
        return [...prev, { kind: "cookie-cake", lineId: uid(), size, option, quantity, unitPrice }];
      });
    },
    [],
  );

  const setCookieCakeQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.lineId !== lineId);
      return prev.map((l) =>
        l.kind === "cookie-cake" && l.lineId === lineId ? { ...l, quantity } : l,
      );
    });
  }, []);

  const addCakeSlice = useCallback((slice: CakeSlice, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.kind === "cake-slice" && l.slice.id === slice.id) as
        CakeSliceLine | undefined;
      if (existing) {
        return prev.map((l) =>
          l.lineId === existing.lineId
            ? { ...existing, quantity: existing.quantity + quantity }
            : l,
        );
      }
      return [
        ...prev,
        { kind: "cake-slice", lineId: uid(), slice, quantity, unitPrice: slice.price },
      ];
    });
  }, []);

  const setCakeSliceQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.lineId !== lineId);
      return prev.map((l) =>
        l.kind === "cake-slice" && l.lineId === lineId ? { ...l, quantity } : l,
      );
    });
  }, []);

  const addCake = useCallback((cake: Cake, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.kind === "cake" && l.cake.id === cake.id) as
        CakeLine | undefined;
      if (existing) {
        return prev.map((l) =>
          l.lineId === existing.lineId
            ? { ...existing, quantity: existing.quantity + quantity }
            : l,
        );
      }
      return [...prev, { kind: "cake", lineId: uid(), cake, quantity, unitPrice: cake.price }];
    });
  }, []);

  const setCakeQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.lineId !== lineId);
      return prev.map((l) => (l.kind === "cake" && l.lineId === lineId ? { ...l, quantity } : l));
    });
  }, []);

  const addBrownie = useCallback((product: BrownieProduct, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.kind === "brownie" && l.product.id === product.id) as
        BrownieLine | undefined;
      if (existing) {
        return prev.map((l) =>
          l.lineId === existing.lineId
            ? { ...existing, quantity: existing.quantity + quantity }
            : l,
        );
      }
      return [
        ...prev,
        { kind: "brownie", lineId: uid(), product, quantity, unitPrice: product.price },
      ];
    });
  }, []);

  const setBrownieQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.lineId !== lineId);
      return prev.map((l) =>
        l.kind === "brownie" && l.lineId === lineId ? { ...l, quantity } : l,
      );
    });
  }, []);

  const setItemQuantity = useCallback((cookieId: string, quantity: number) => {
    const cookie = getCookie(cookieId);
    if (!cookie) return;
    setLines((prev) => {
      const existing = prev.find((l) => l.kind === "item" && l.cookieId === cookieId) as
        ItemLine | undefined;
      if (quantity <= 0) return prev.filter((l) => l.lineId !== existing?.lineId);
      if (!existing) {
        return [
          ...prev,
          { kind: "item", lineId: uid(), cookieId, quantity, unitPrice: cookie.pricePerPiece },
        ];
      }
      return prev.map((l) => (l.lineId === existing.lineId ? { ...existing, quantity } : l));
    });
  }, []);

  const removeLine = useCallback((lineId: string) => {
    setLines((prev) => prev.filter((l) => l.lineId !== lineId));
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const boxes = lines.filter((l): l is BoxLine => l.kind === "box");
    const items = lines.filter((l): l is ItemLine => l.kind === "item");
    const scops = lines.filter((l): l is ScopLine => l.kind === "scop");
    const customScoops = lines.filter((l): l is CustomScoopLine => l.kind === "custom-scoop");
    const miniCookies = lines.filter((l): l is MiniCookieLine => l.kind === "mini-cookie");
    const brookies = lines.filter((l): l is BrookieLine => l.kind === "brookie");
    const cookieBites = lines.filter((l): l is CookieBiteLine => l.kind === "cookie-bite");
    const cupCookies = lines.filter((l): l is CupCookieLine => l.kind === "cup-cookie");
    const cookieCakes = lines.filter((l): l is CookieCakeLine => l.kind === "cookie-cake");
    const cakeSlices = lines.filter((l): l is CakeSliceLine => l.kind === "cake-slice");
    const cakes = lines.filter((l): l is CakeLine => l.kind === "cake");
    const brownies = lines.filter((l): l is BrownieLine => l.kind === "brownie");
    const total =
      boxes.reduce((s, b) => s + b.price, 0) +
      items.reduce((s, i) => s + i.unitPrice * i.quantity, 0) +
      scops.reduce((s, sc) => s + sc.unitPrice * sc.quantity, 0) +
      customScoops.reduce((s, cs) => s + cs.unitPrice * cs.quantity, 0) +
      miniCookies.reduce((s, mc) => s + mc.price, 0) +
      brookies.reduce((s, br) => s + br.unitPrice * br.quantity, 0) +
      cookieBites.reduce((s, cb) => s + cb.unitPrice * cb.quantity, 0) +
      cupCookies.reduce((s, cc) => s + cc.price, 0) +
      cookieCakes.reduce((s, ck) => s + ck.unitPrice * ck.quantity, 0) +
      cakeSlices.reduce((s, cs) => s + cs.unitPrice * cs.quantity, 0) +
      cakes.reduce((s, c) => s + c.unitPrice * c.quantity, 0) +
      brownies.reduce((s, br) => s + br.unitPrice * br.quantity, 0);
    const count =
      boxes.length +
      items.reduce((s, i) => s + i.quantity, 0) +
      scops.reduce((s, sc) => s + sc.quantity, 0) +
      customScoops.reduce((s, cs) => s + cs.quantity, 0) +
      miniCookies.reduce((s, mc) => s + mc.qty, 0) +
      brookies.reduce((s, br) => s + br.quantity, 0) +
      cookieBites.reduce((s, cb) => s + cb.quantity, 0) +
      cupCookies.reduce((s, cc) => s + cc.qty, 0) +
      cookieCakes.reduce((s, ck) => s + ck.quantity, 0) +
      cakeSlices.reduce((s, cs) => s + cs.quantity, 0) +
      cakes.reduce((s, c) => s + c.quantity, 0) +
      brownies.reduce((s, br) => s + br.quantity, 0);
    return {
      lines,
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
      count,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addBox,
      addItem,
      setItemQuantity,
      addScop,
      setScopQuantity,
      addCustomScoop,
      setCustomScoopQuantity,
      addMiniCookies,
      addBrookie,
      setBrookieQuantity,
      addCookieBites,
      setCookieBitesQuantity,
      addCupCookies,
      addCookieCake,
      setCookieCakeQuantity,
      addCakeSlice,
      setCakeSliceQuantity,
      addCake,
      setCakeQuantity,
      addBrownie,
      setBrownieQuantity,
      removeLine,
      clear: () => setLines([]),
    };
  }, [
    lines,
    isOpen,
    addBox,
    addItem,
    setItemQuantity,
    addScop,
    setScopQuantity,
    addCustomScoop,
    setCustomScoopQuantity,
    addMiniCookies,
    addBrookie,
    setBrookieQuantity,
    addCookieBites,
    setCookieBitesQuantity,
    addCupCookies,
    addCookieCake,
    setCookieCakeQuantity,
    addCakeSlice,
    setCakeSliceQuantity,
    addCake,
    setCakeQuantity,
    addBrownie,
    setBrownieQuantity,
    removeLine,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
