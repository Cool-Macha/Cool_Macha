"use server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { newAccessKey, newOrderNumber, quote, releaseStock, reserveStock, type CartLine } from "@/lib/orders";
import { createPaymentRequest, hitpayEnabled } from "@/lib/hitpay";
import { malaysianStates } from "@/lib/site";
import { normalisePhone } from "@/lib/shipping";

const lineSchema = z.array(z.object({ variantId: z.number().int().positive(), quantity: z.number().int().min(1).max(10) })).min(1).max(30);

export async function getQuote(lines: CartLine[], state: string, coupon: string, method: "online" | "cod") {
  const parsed = lineSchema.safeParse(lines);
  if (!parsed.success) return null;
  const q = await quote(parsed.data, state, coupon, method);
  return {
    subtotal: q.subtotal,
    discount: q.discount,
    shipping: q.shipping,
    codFee: q.codFee,
    total: q.total,
    couponApplied: q.couponApplied,
    couponError: q.couponError,
    codAvailable: q.codAvailable,
    errors: q.errors,
    prices: Object.fromEntries(q.items.map((i) => [i.variantId, i.price])),
  };
}

const formSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().min(9, "Enter a valid Malaysian phone number"),
  address1: z.string().trim().min(5, "Enter your address").max(160),
  address2: z.string().trim().max(160).default(""),
  city: z.string().trim().min(2, "Enter your city").max(60),
  state: z.enum(malaysianStates as [string, ...string[]], { message: "Choose a state" }),
  postcode: z.string().trim().regex(/^\d{5}$/, "Postcode must be 5 digits"),
  notes: z.string().trim().max(300).default(""),
  coupon: z.string().trim().max(30).default(""),
  paymentMethod: z.enum(["online", "cod"]),
});

export type PlaceOrderResult = { ok: false; error: string; field?: string } | { ok: true; redirect: string };

export async function placeOrder(input: Record<string, string>, lines: CartLine[]): Promise<PlaceOrderResult> {
  const f = formSchema.safeParse(input);
  if (!f.success) {
    const issue = f.error.issues[0];
    return { ok: false, error: issue.message, field: String(issue.path[0]) };
  }
  const phone = normalisePhone(f.data.phone);
  if (!phone) return { ok: false, error: "Enter a valid Malaysian mobile number (e.g. 012-345 6789)", field: "phone" };
  const l = lineSchema.safeParse(lines);
  if (!l.success) return { ok: false, error: "Your cart is empty." };

  const q = await quote(l.data, f.data.state, f.data.coupon, f.data.paymentMethod);
  if (q.errors.length) return { ok: false, error: q.errors[0] };
  if (f.data.paymentMethod === "cod" && !q.codAvailable) return { ok: false, error: "Cash on delivery isn't available for this address or order amount." };

  const reserved = await reserveStock(q.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })));
  if (!reserved) return { ok: false, error: "Sorry, some sizes just sold out. Please review your cart." };

  const db = await getDb();
  const user = await getCurrentUser();
  const orderNumber = newOrderNumber();
  const accessKey = newAccessKey();
  const isCod = f.data.paymentMethod === "cod";
  let orderId: number | null = null;
  try {
    const [order] = await db
      .insert(schema.orders)
      .values({
        orderNumber,
        accessKey,
        userId: user?.id ?? null,
        email: f.data.email,
        name: f.data.name,
        phone,
        address1: f.data.address1,
        address2: f.data.address2,
        city: f.data.city,
        state: f.data.state,
        postcode: f.data.postcode,
        notes: f.data.notes,
        subtotal: q.subtotal,
        discount: q.discount,
        shipping: q.shipping,
        codFee: q.codFee,
        total: q.total,
        couponCode: q.couponApplied,
        paymentMethod: f.data.paymentMethod,
        status: isCod ? "confirmed" : "pending",
      })
      .returning();
    orderId = order.id;
    await db.insert(schema.orderItems).values(
      q.items.map((i) => ({
        orderId: order.id,
        productId: i.productId,
        variantId: i.variantId,
        name: i.name,
        size: i.size,
        image: i.image,
        unitPrice: i.price,
        quantity: i.quantity,
      })),
    );

    const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const orderUrl = `/orders/${orderNumber}?k=${accessKey}&placed=1`;
    if (isCod) return { ok: true, redirect: orderUrl };
    if (!hitpayEnabled()) return { ok: true, redirect: `/checkout/pay/${orderNumber}?k=${accessKey}` };

    const pr = await createPaymentRequest({
      amountSen: q.total,
      email: f.data.email,
      name: f.data.name,
      phone,
      reference: orderNumber,
      redirectUrl: `${site}${orderUrl}`,
    });
    await db.update(schema.orders).set({ paymentRef: pr.id }).where(eq(schema.orders.id, order.id));
    return { ok: true, redirect: pr.url };
  } catch (e) {
    console.error("placeOrder failed", e);
    if (orderId) await db.delete(schema.orders).where(eq(schema.orders.id, orderId));
    await releaseStock(q.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })));
    return { ok: false, error: "We couldn't start the payment. Please try again in a moment." };
  }
}
