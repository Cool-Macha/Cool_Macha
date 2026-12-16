"use client";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  variantId: number;
  productId: number;
  slug: string;
  name: string;
  size: string;
  price: number;
  image: string;
  quantity: number;
};

type CartCtx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: CartItem, opts?: { silent?: boolean }) => void;
  update: (variantId: number, quantity: number) => void;
  remove: (variantId: number) => void;
  clear: () => void;
};
type WishCtx = { slugs: string[]; toggle: (slug: string) => void; has: (slug: string) => boolean };

const Cart = createContext<CartCtx | null>(null);
const Wish = createContext<WishCtx | null>(null);

function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value, ready]);
  return [value, setValue] as const;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useStored<CartItem[]>("cm_cart", []);
  const [slugs, setSlugs] = useStored<string[]>("cm_wishlist", []);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  const add = useCallback(
    (item: CartItem, opts?: { silent?: boolean }) => {
      setItems((cur) => {
        const ex = cur.find((i) => i.variantId === item.variantId);
        if (ex) return cur.map((i) => (i.variantId === item.variantId ? { ...i, quantity: Math.min(10, i.quantity + item.quantity) } : i));
        return [...cur, item];
      });
      if (!opts?.silent) setOpen(true);
    },
    [setItems],
  );
  const update = useCallback(
    (variantId: number, quantity: number) =>
      setItems((cur) => cur.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.max(1, Math.min(10, quantity)) } : i))),
    [setItems],
  );
  const remove = useCallback((variantId: number) => setItems((cur) => cur.filter((i) => i.variantId !== variantId)), [setItems]);
  const clear = useCallback(() => setItems([]), [setItems]);

  const cart = useMemo<CartCtx>(
    () => ({
      items,
      count: items.reduce((a, i) => a + i.quantity, 0),
      subtotal: items.reduce((a, i) => a + i.quantity * i.price, 0),
      open,
      setOpen,
      add,
      update,
      remove,
      clear,
    }),
    [items, open, add, update, remove, clear],
  );
  const wish = useMemo<WishCtx>(
    () => ({
      slugs,
      has: (s) => slugs.includes(s),
      toggle: (s) => setSlugs((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s])),
    }),
    [slugs, setSlugs],
  );
  return (
    <Cart.Provider value={cart}>
      <Wish.Provider value={wish}>{children}</Wish.Provider>
    </Cart.Provider>
  );
}

export function useCart() {
  const c = useContext(Cart);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
export function useWishlist() {
  const c = useContext(Wish);
  if (!c) throw new Error("useWishlist outside provider");
  return c;
}
