import "server-only";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { codAllowed, shippingFor } from "./shipping";
import { shippingConfig } from "./site";

const { variants, products, coupons, orders, orderItems } = schema;

export type CartLine = { variantId: number; quantity: number };

export async function quote(lines: CartLine[], state: string, couponCode?: string, paymentMethod: "online" | "cod" = "online") {
  const db = await getDb();
  const ids = lines.map((l) => l.variantId);
  const rows = ids.length
    ? await db
        .select({
          variantId: variants.id,
          size: variants.size,
          stock: variants.stock,
          productId: products.id,
          name: products.name,
          slug: products.slug,
          price: products.price,
          images: products.images,
          active: products.isActive,
        })
        .from(variants)
        .innerJoin(products, eq(products.id, variants.productId))
        .where(inArray(variants.id, ids))
    : [];

  const errors: string[] = [];
  const items = lines.flatMap((l) => {
    const r = rows.find((x) => x.variantId === l.variantId);
    if (!r || !r.active) {
      errors.push("An item in your cart is no longer available.");
      return [];
    }
    const qty = Math.max(1, Math.min(10, Math.floor(l.quantity)));
    if (r.stock < qty) errors.push(`${r.name} (${r.size}) has only ${r.stock} left.`);
    return [{ ...r, quantity: qty, image: r.images[0] ?? "" }];
  });

  const subtotal = items.reduce((a, i) => a + i.price * i.quantity, 0);
  let discount = 0;
  let couponApplied: string | null = null;
  let couponError: string | null = null;
  if (couponCode?.trim()) {
    const code = couponCode.trim().toUpperCase();
    const [c] = await db.select().from(coupons).where(eq(coupons.code, code));
    if (!c || !c.isActive || (c.expiresAt && c.expiresAt < new Date())) couponError = "This code isn't valid.";
    else if (subtotal < c.minSubtotal) couponError = `Spend RM${c.minSubtotal / 100} to use this code.`;
    else {
      discount = c.kind === "percent" ? Math.round((subtotal * c.value) / 100) : Math.min(c.value, subtotal);
      couponApplied = code;
    }
  }
  const afterDiscount = subtotal - discount;
  const shipping = state ? shippingFor(state, afterDiscount) : 0;
  const codFee = paymentMethod === "cod" ? shippingConfig.codFee : 0;
  const total = afterDiscount + shipping + codFee;
  return {
    items,
    subtotal,
    discount,
    shipping,
    codFee,
    total,
    couponApplied,
    couponError,
    codAvailable: state ? codAllowed(state, afterDiscount + shipping) : true,
    errors,
  };
}

export function newOrderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
  return `CM${ymd}${rand}`;
}

export function newAccessKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Reserve stock. Each update only succeeds if enough stock remains; on failure, earlier reservations are rolled back. */
export async function reserveStock(items: { variantId: number; quantity: number }[]) {
  const db = await getDb();
  const done: typeof items = [];
  for (const it of items) {
    const res = await db
      .update(variants)
      .set({ stock: sql`${variants.stock} - ${it.quantity}` })
      .where(and(eq(variants.id, it.variantId), gte(variants.stock, it.quantity)))
      .returning({ id: variants.id });
    if (!res.length) {
      await releaseStock(done);
      return false;
    }
    done.push(it);
  }
  return true;
}

export async function releaseStock(items: { variantId: number | null; quantity: number }[]) {
  const db = await getDb();
  for (const it of items) {
    if (!it.variantId) continue;
    await db.update(variants).set({ stock: sql`${variants.stock} + ${it.quantity}` }).where(eq(variants.id, it.variantId));
  }
}

export async function markOrderPaid(orderNumber: string, paymentRef: string) {
  const db = await getDb();
  await db
    .update(orders)
    .set({ paymentStatus: "paid", status: "confirmed", paymentRef, updatedAt: new Date() })
    .where(and(eq(orders.orderNumber, orderNumber), eq(orders.paymentStatus, "pending")));
}

export async function cancelOrder(orderId: number, paymentStatus: "failed" | "pending" | "refunded" = "failed") {
  const db = await getDb();
  const [o] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!o || o.status === "cancelled") return;
  const its = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  await db.update(orders).set({ status: "cancelled", paymentStatus, updatedAt: new Date() }).where(eq(orders.id, orderId));
  await releaseStock(its);
}
