"use client";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useCart } from "@/components/providers";
import { Qty } from "@/components/cart-drawer";
import { rm } from "@/lib/money";

export default function CartPage() {
  const { items, update, remove, subtotal } = useCart();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-5xl">Your Cart</h1>
      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted">Your cart is empty.</p>
          <Link href="/collections/all" className="btn btn-primary mt-6">Start shopping</Link>
        </div>
      ) : (
        <div className="mt-8 grid md:grid-cols-[1fr_320px] gap-10">
          <div className="divide-y divide-line border-y border-line">
            {items.map((i) => (
              <div key={i.variantId} className="py-5 flex gap-4">
                <img src={i.image} alt="" className="w-24 h-30 object-cover rounded-xl bg-sand" />
                <div className="flex-1">
                  <Link href={`/products/${i.slug}`} className="font-semibold hover:underline">{i.name}</Link>
                  <p className="text-sm text-muted">Size {i.size} · {rm(i.price)}</p>
                  <div className="mt-3 flex items-center gap-4">
                    <Qty value={i.quantity} onChange={(q) => update(i.variantId, q)} />
                    <button onClick={() => remove(i.variantId)} className="text-muted hover:text-chilli text-sm flex items-center gap-1"><Trash2 className="size-4" /> Remove</button>
                  </div>
                </div>
                <p className="font-bold">{rm(i.price * i.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="bg-white border border-line rounded-2xl p-6 h-fit">
            <div className="flex justify-between font-bold text-lg"><span>Subtotal</span><span>{rm(subtotal)}</span></div>
            <p className="text-xs text-muted mt-2">Shipping, discounts and payment options at checkout.</p>
            <Link href="/checkout" className="btn btn-primary w-full mt-5">Checkout</Link>
          </div>
        </div>
      )}
    </div>
  );
}
