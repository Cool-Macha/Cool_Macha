"use client";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { useWishlist } from "./providers";
import { discountPct, rm } from "@/lib/money";
import type { ProductCard as P } from "@/lib/catalog";

export function ProductCard({ p }: { p: P }) {
  const { has, toggle } = useWishlist();
  const off = discountPct(p.price, p.compareAtPrice);
  const soldOut = p.sizes.every((s) => !s.inStock);
  return (
    <div className="group relative">
      <Link href={`/products/${p.slug}`} className="block relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
        <img src={p.images[0]} alt={p.name} loading="lazy" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:opacity-0" />
        {p.images[1] && (
          <img src={p.images[1]} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-0 transition duration-500 group-hover:opacity-100" />
        )}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {off > 0 && <span className="bg-chilli text-white text-[11px] font-bold px-2 py-1 rounded-full">-{off}%</span>}
          {soldOut && <span className="bg-ink text-white text-[11px] font-bold px-2 py-1 rounded-full">Sold out</span>}
        </div>
      </Link>
      <button
        onClick={() => toggle(p.slug)}
        aria-label={has(p.slug) ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute top-3 right-3 size-9 rounded-full bg-white/90 grid place-items-center shadow-sm hover:scale-110 transition"
      >
        <Heart className={`size-4 ${has(p.slug) ? "fill-chilli text-chilli" : ""}`} />
      </button>
      <div className="pt-3">
        <Link href={`/products/${p.slug}`} className="font-semibold text-sm leading-snug line-clamp-2 hover:underline">
          {p.name}
        </Link>
        <div className="mt-1 flex items-center gap-1 text-xs text-muted">
          {p.reviewCount > 0 ? (
            <>
              <Star className="size-3.5 fill-marigold text-marigold" />
              <span className="font-semibold text-ink">{p.rating.toFixed(1)}</span>
              <span>({p.reviewCount} {p.reviewCount === 1 ? "review" : "reviews"})</span>
            </>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-bold">{rm(p.price)}</span>
          {p.compareAtPrice && p.compareAtPrice > p.price && <span className="text-sm text-muted line-through">{rm(p.compareAtPrice)}</span>}
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {p.sizes.map((s) => (
            <span
              key={s.size}
              className={`text-[10px] font-semibold border rounded px-1.5 py-0.5 ${s.inStock ? "border-line" : "border-line text-muted/50 line-through"}`}
            >
              {s.size}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
