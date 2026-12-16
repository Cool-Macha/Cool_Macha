import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { rm } from "@/lib/money";
import { updateOrder } from "../../actions";
import { StatusPill } from "../../ui";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const db = await getDb();
  const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, id));
  if (!o) notFound();
  const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, id)).orderBy(asc(schema.orderItems.id));
  return (
    <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
      <div className="bg-white border border-line rounded-2xl p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl">{o.orderNumber}</h1>
          <StatusPill status={o.status} /><StatusPill status={o.paymentStatus} />
        </div>
        <p className="text-sm text-muted">{o.createdAt.toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur" })} · {o.paymentMethod === "cod" ? "Cash on delivery" : `Online${o.paymentRef ? ` · ref ${o.paymentRef}` : ""}`}</p>
        <div className="mt-6 divide-y divide-line">
          {items.map((i) => (
            <div key={i.id} className="py-3 flex gap-3 items-center text-sm">
              <img src={i.image} alt="" className="w-12 h-14 rounded object-cover" />
              <div className="flex-1"><p className="font-semibold">{i.name}</p><p className="text-muted">Size {i.size} × {i.quantity}</p></div>
              <p>{rm(i.unitPrice * i.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-line pt-3 text-sm space-y-1">
          <p className="flex justify-between"><span>Subtotal</span><span>{rm(o.subtotal)}</span></p>
          {o.discount > 0 && <p className="flex justify-between"><span>Discount ({o.couponCode})</span><span>−{rm(o.discount)}</span></p>}
          <p className="flex justify-between"><span>Shipping</span><span>{rm(o.shipping)}</span></p>
          {o.codFee > 0 && <p className="flex justify-between"><span>COD fee</span><span>{rm(o.codFee)}</span></p>}
          <p className="flex justify-between font-extrabold text-base"><span>Total</span><span>{rm(o.total)}</span></p>
        </div>
        <div className="grid sm:grid-cols-2 gap-6 mt-6 text-sm">
          <div>
            <p className="font-bold text-xs uppercase mb-1">Ship to</p>
            <p>{o.name}<br />{o.address1}{o.address2 && <>, {o.address2}</>}<br />{o.postcode} {o.city}<br />{o.state}</p>
          </div>
          <div>
            <p className="font-bold text-xs uppercase mb-1">Contact</p>
            <p>{o.email}<br /><a className="underline" href={`https://wa.me/${o.phone.replace(/\D/g, "")}`}>{o.phone} (WhatsApp)</a></p>
            {o.notes && <><p className="font-bold text-xs uppercase mt-3 mb-1">Notes</p><p>{o.notes}</p></>}
          </div>
        </div>
      </div>
      <form action={updateOrder} className="bg-white border border-line rounded-2xl p-6 space-y-4 h-fit">
        <h2 className="font-display text-2xl">Update order</h2>
        <input type="hidden" name="id" value={o.id} />
        <div>
          <label className="label">Status</label>
          <select name="status" defaultValue={o.status} className="input">
            {["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <p className="text-xs text-muted mt-1">Cancelling puts the stock back.</p>
        </div>
        <div>
          <label className="label">Payment</label>
          <select name="paymentStatus" defaultValue={o.paymentStatus} className="input">
            {["pending", "paid", "failed", "refunded"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div><label className="label">Courier</label><input name="courier" defaultValue={o.courier ?? ""} placeholder="J&T, Ninja Van, Pos Laju…" className="input" /></div>
        <div><label className="label">Tracking number</label><input name="trackingNumber" defaultValue={o.trackingNumber ?? ""} className="input" /></div>
        <button className="btn btn-primary w-full">Save</button>
      </form>
    </div>
  );
}
