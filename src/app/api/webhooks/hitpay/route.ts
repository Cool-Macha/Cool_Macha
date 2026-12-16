import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { verifyWebhook } from "@/lib/hitpay";
import { markOrderPaid } from "@/lib/orders";

// Register this URL in HitPay Dashboard > Developers > Webhook Endpoints
// (event: payment_request.completed):  https://YOUR-DOMAIN/api/webhooks/hitpay
export async function POST(req: Request) {
  const raw = await req.text();
  if (!(await verifyWebhook(raw, req.headers.get("hitpay-signature")))) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }
  const data = JSON.parse(raw) as { id: string; status: string; reference_number: string; amount: string; currency: string };
  if (data.status !== "completed") return NextResponse.json({ ok: true });

  const db = await getDb();
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.orderNumber, data.reference_number));
  if (!order) return NextResponse.json({ error: "order not found" }, { status: 404 });
  const paidSen = Math.round(Number(data.amount) * 100);
  if (data.currency?.toUpperCase() !== "MYR" || paidSen !== order.total) {
    console.error("HitPay amount mismatch", data.reference_number, data.amount, order.total);
    return NextResponse.json({ error: "amount mismatch" }, { status: 400 });
  }
  await markOrderPaid(order.orderNumber, data.id);
  return NextResponse.json({ ok: true });
}
