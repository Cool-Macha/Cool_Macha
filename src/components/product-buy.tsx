"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Ruler, Truck, RefreshCw, ShieldCheck, X } from "lucide-react";
import { useCart, useWishlist } from "./providers";
import { Qty } from "./cart-drawer";
import { sizeChart } from "@/lib/sizes";

type V = { id: number; size: string; stock: number };

export function ProductBuy(props: {
  product: { id: number; slug: string; name: string; price: number; image: string; categorySlug: string };
  variants: V[];
}) {
  const { product, variants } = props;
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const router = useRouter();
  const [size, setSize] = useState<V | null>(variants.length === 1 && variants[0].stock > 0 ? variants[0] : null);
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState("");
  const [chart, setChart] = useState(false);
  const apparel = !["posters", "tote-bags"].includes(product.categorySlug);

  function addToCart(buyNow = false) {
    if (!size) return setErr("Please choose a size");
    add({ variantId: size.id, productId: product.id, slug: product.slug, name: product.name, size: size.size, price: product.price, image: product.image, quantity: qty }, { silent: buyNow });
    if (buyNow) router.push("/checkout");
  }

  return (
    <div>
      <div className="flex items-center justify-between mt-6 mb-2">
        <p className="font-bold text-sm uppercase tracking-wide">Size{size ? `: ${size.size}` : ""}</p>
        {apparel && product.categorySlug !== "kids" && (
          <button onClick={() => setChart(true)} className="text-sm font-semibold underline flex items-center gap-1"><Ruler className="size-4" /> Size guide</button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => (
          <button
            key={v.id}
            disabled={v.stock <= 0}
            onClick={() => { setSize(v); setErr(""); }}
            className={`min-w-14 h-11 px-3 rounded-lg border-2 text-sm font-bold transition ${
              size?.id === v.id ? "bg-ink text-white border-ink" : "bg-white border-line hover:border-ink"
            } disabled:opacity-40 disabled:line-through disabled:cursor-not-allowed`}
          >
            {v.size}
          </button>
        ))}
      </div>
      {size && size.stock > 0 && size.stock <= 5 && <p className="text-chilli text-sm font-semibold mt-2">Only {size.stock} left in {size.size}!</p>}
      {err && <p className="text-chilli text-sm font-semibold mt-2">{err}</p>}

      <div className="mt-6 flex items-center gap-3">
        <Qty value={qty} onChange={(q) => setQty(Math.max(1, Math.min(10, q)))} />
        <button onClick={() => addToCart()} className="btn btn-outline flex-1">Add to cart</button>
        <button onClick={() => toggle(product.slug)} className="size-12 shrink-0 rounded-full border-2 border-line grid place-items-center hover:border-ink" aria-label="Wishlist">
          <Heart className={`size-5 ${has(product.slug) ? "fill-chilli text-chilli" : ""}`} />
        </button>
      </div>
      <button onClick={() => addToCart(true)} className="btn btn-primary w-full mt-3">Buy it now</button>

      <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-white rounded-xl p-3 border border-line"><Truck className="size-5 mx-auto mb-1" />Ships in 1–2 days</div>
        <div className="bg-white rounded-xl p-3 border border-line"><RefreshCw className="size-5 mx-auto mb-1" />7-day exchange</div>
        <div className="bg-white rounded-xl p-3 border border-line"><ShieldCheck className="size-5 mx-auto mb-1" />Secure FPX & cards</div>
      </div>

      {chart && <SizeChart oversized={product.categorySlug === "oversized-tees"} onClose={() => setChart(false)} />}
    </div>
  );
}

export function SizeChart({ oversized, onClose }: { oversized: boolean; onClose: () => void }) {
  const rows = oversized ? sizeChart.oversized : sizeChart.regular;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-cream rounded-2xl p-6 w-full max-w-md">
        <button className="absolute top-4 right-4" onClick={onClose}><X /></button>
        <p className="font-display text-3xl">Size guide</p>
        <p className="text-sm text-muted mt-1">{oversized ? "Oversized fit" : "Regular fit"} · measurements in inches</p>
        <table className="w-full mt-4 text-sm">
          <thead><tr className="border-b-2 border-ink text-left"><th className="py-2">Size</th><th>Chest</th><th>Length</th></tr></thead>
          <tbody>
            {rows.map(([s, c, l]) => (
              <tr key={s} className="border-b border-line"><td className="py-2 font-bold">{s}</td><td>{c}</td><td>{l}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-muted mt-3">Tip: between sizes? Size up for a relaxed fit.</p>
      </div>
    </div>
  );
}
