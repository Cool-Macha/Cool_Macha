import "server-only";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "./db";
import { getCurrentUser } from "./auth";

/** Load an order if the visitor may see it: secret link key, the owning customer, or an admin. */
export async function loadOrderForViewer(orderNumber: string, key?: string) {
  const db = await getDb();
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.orderNumber, orderNumber));
  if (!order) return null;
  let allowed = !!key && key === order.accessKey;
  if (!allowed) {
    const u = await getCurrentUser();
    allowed = !!u && (u.role === "admin" || u.id === order.userId);
  }
  if (!allowed) return null;
  const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id)).orderBy(asc(schema.orderItems.id));
  return { order, items };
}

export const statusLabel: Record<string, string> = {
  pending: "Awaiting payment",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
