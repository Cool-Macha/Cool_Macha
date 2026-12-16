"use client";
import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "./providers";
import { rm } from "@/lib/money";
import { shippingConfig } from "@/lib/site";

export function CartDrawer() {
  const { items, open, setOpen, update, remove, subtotal } = useCart();
  if (!open) return null;
  const left = shippingConfig.westFreeFrom - subtotal;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <aside className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-cream flex flex-col">
        <div className="flex items-center justify-between px-5 h-16 border-b border-line">
          <h2 className="font-display text-2xl">Your Cart</h2>
          <button onClick={() => setOpen(false)} aria-label="Close cart"><X /></button>
        </div>
        {items.length > 0 && (
          <div className="px-5 py-3 bg-sand text-sm">
            {left > 0 ? (
              <>Add <b>{rm(left)}</b> more for <b>free shipping</b> in West Malaysia</>
            ) : (
              <>🎉 You've unlocked <b>free shipping</b> in West Malaysia</>
            )}
            <div className="mt-2 h-1.5 bg-white rounded-full overflow-hidden">
              <div className="h-full bg-marigold" style={{ width: `${Math.min(100, (subtotal / shippingConfig.westFreeFrom) * 100)}%` }} />
            </div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-5 divide-y divide-line">
          {items.length === 0 && (
            <div className="py-20 text-center">
              <p className="font-display text-3xl">Cart is empty, macha!</p>
              <button onClick={() => setOpen(false)} className="btn btn-primary mt-6">Continue shopping</button>
            </div>
          )}
          {items.map((i) => (
            <div key={i.variantId} className="py-4 flex gap-4">
              <Link href={`/products/${i.slug}`} onClick={() => setOpen(false)} className="w-20 shrink-0">
                <img src={i.image} alt={i.name} className="w-20 h-24 object-cover rounded-lg bg-sand" />
              </Link>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm leading-snug">{i.name}</p>
                <p className="text-xs text-muted mt-0.5">Size: {i.size}</p>
                <div className="mt-2 flex items-center justify-between">
                  <Qty value={i.quantity} onChange={(q) => update(i.variantId, q)} />
                  <span className="font-bold">{rm(i.price * i.quantity)}</span>
                </div>
              </div>
              <button onClick={() => remove(i.variantId)} className="self-start text-muted hover:text-chilli" aria-label="Remove">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <div className="border-t border-line p-5 space-y-3 bg-white">
            <div className="flex justify-between font-bold text-lg">
              <span>Subtotal</span>
              <span>{rm(subtotal)}</span>
            </div>
            <p className="text-xs text-muted">Shipping and discount codes are calculated at checkout.</p>
            <Link href="/checkout" onClick={() => setOpen(false)} className="btn btn-primary w-full">Checkout</Link>
            <Link href="/cart" onClick={() => setOpen(false)} className="btn btn-outline w-full">View cart</Link>
          </div>
        )}
      </aside>
    </div>
  );
}

export function Qty({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="inline-flex items-center border border-line rounded-full bg-white">
      <button className="p-1.5 px-2.5" onClick={() => onChange(value - 1)} aria-label="Decrease"><Minus className="size-3.5" /></button>
      <span className="w-6 text-center text-sm font-semibold">{value}</span>
      <button className="p-1.5 px-2.5" onClick={() => onChange(value + 1)} aria-label="Increase"><Plus className="size-3.5" /></button>
    </div>
  );
}
