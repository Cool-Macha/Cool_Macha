"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useWishlist } from "@/components/providers";
import { ProductCard } from "@/components/product-card";
import type { ProductCard as P } from "@/lib/catalog";

export default function WishlistPage() {
  const { slugs } = useWishlist();
  const [items, setItems] = useState<P[] | null>(null);
  useEffect(() => {
    if (!slugs.length) return setItems([]);
    fetch(`/api/products?slugs=${slugs.join(",")}`).then((r) => r.json()).then(setItems);
  }, [slugs]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-5xl">Wishlist</h1>
      {items && items.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-muted">Nothing saved yet. Tap the heart on any product to save it here.</p>
          <Link href="/collections/all" className="btn btn-primary mt-6">Browse products</Link>
        </div>
      )}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">
        {items?.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </div>
  );
}
