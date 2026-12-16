import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { desc, eq } from "drizzle-orm";
import { CheckoutForm } from "./checkout-form";
import { hitpayEnabled } from "@/lib/hitpay";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  let prefill: Record<string, string> = {};
  if (user) {
    const db = await getDb();
    const [last] = await db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt)).limit(1);
    prefill = { email: user.email, name: user.name };
    if (last) Object.assign(prefill, { phone: last.phone, address1: last.address1, address2: last.address2, city: last.city, state: last.state, postcode: last.postcode });
  }
  return <CheckoutForm prefill={prefill} loggedIn={!!user} testMode={!hitpayEnabled()} />;
}
