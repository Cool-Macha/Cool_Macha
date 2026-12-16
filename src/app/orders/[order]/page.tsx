import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, Clock, Package, Truck, XCircle } from "lucide-react";
import { loadOrderForViewer, statusLabel } from "@/lib/order-view";
import { rm } from "@/lib/money";
import { ClearCart } from "./clear-cart";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

type Props = { params: Promise<{ order: string }>; searchParams: Promise<{ k?: string; placed?: string }> };

const steps = ["confirmed", "packed", "shipped", "delivered"];

export default async function OrderPage({ params, searchParams }: Props) {
  const { order: num } = await params;
  const sp = await searchParams;
  const data = await loadOrderForViewer(num, sp.k);
  if (!data) notFound();
  const { order: o, items } = data;
  const awaiting = o.paymentMethod === "online" && o.paymentStatus === "pending" && o.status === "pending";
  const stepIdx = steps.indexOf(o.status);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      {sp.placed && o.status !== "cancelled" && !awaiting && <ClearCart />}
      <div className="text-center">
        {o.status === "cancelled" ? (
          <XCircle className="size-14 mx-auto text-chilli" />
        ) : awaiting ? (
          <Clock className="size-14 mx-auto text-marigold-dark" />
        ) : (
          <CheckCircle2 className="size-14 mx-auto text-leaf" />
        )}
        <h1 className="font-display text-4xl md:text-5xl mt-4">
          {o.status === "cancelled" ? "Order cancelled" : awaiting ? "Waiting for payment" : "Thank you, macha!"}
        </h1>
        <p className="mt-2 text-muted">
          Order <b className="text-ink">{o.orderNumber}</b> · {o.createdAt.toLocaleString("en-MY", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kuala_Lumpur" })}
        </p>
        {awaiting && (
          <p className="mt-3 text-sm max-w-md mx-auto">We haven't received payment confirmation yet. If you just paid, refresh this page in a minute. If the payment didn't go through, you can <Link href="/checkout" className="underline">try again</Link>.</p>
        )}
        {!awaiting && o.status !== "cancelled" && (
          <p className="mt-3 text-sm">Save or bookmark this page to track your order. We'll WhatsApp or email {o.email} when it ships.</p>
        )}
      </div>

      {o.status !== "cancelled" && !awaiting && (
        <div className="mt-10 grid grid-cols-4 gap-2 text-center text-xs font-semibold">
          {[["Confirmed", CheckCircle2], ["Packed", Package], ["Shipped", Truck], ["Delivered", CheckCircle2]].map(([l, Icon]: any, k) => (
            <div key={l} className={k <= stepIdx ? "text-ink" : "text-muted/50"}>
              <div className={`h-1.5 rounded-full mb-3 ${k <= stepIdx ? "bg-marigold" : "bg-line"}`} />
              <Icon className="size-5 mx-auto mb-1" />
              {l}
            </div>
          ))}
        </div>
      )}
      {o.trackingNumber && (
        <p className="mt-6 text-center text-sm bg-white border border-line rounded-xl p-3">Tracking: <b>{o.courier}</b> {o.trackingNumber}</p>
      )}

      <div className="mt-10 bg-white border border-line rounded-2xl p-6">
        <div className="divide-y divide-line">
          {items.map((i) => (
            <div key={i.id} className="py-3 flex gap-3 items-center">
              <img src={i.image} alt="" className="w-14 h-16 rounded-lg object-cover bg-sand" />
              <div className="flex-1 text-sm"><p className="font-semibold">{i.name}</p><p className="text-muted">Size {i.size} × {i.quantity}</p></div>
              <p className="font-semibold text-sm">{rm(i.unitPrice * i.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-line mt-3 pt-3 space-y-1 text-sm">
          <R l="Subtotal" r={rm(o.subtotal)} />
          {o.discount > 0 && <R l={`Discount (${o.couponCode})`} r={`−${rm(o.discount)}`} />}
          <R l="Shipping" r={o.shipping ? rm(o.shipping) : "FREE"} />
          {o.codFee > 0 && <R l="COD fee" r={rm(o.codFee)} />}
          <R l="Total" r={rm(o.total)} bold />
        </div>
        <div className="grid sm:grid-cols-2 gap-6 mt-6 text-sm">
          <div>
            <p className="font-bold uppercase text-xs tracking-wider mb-1">Deliver to</p>
            <p>{o.name}<br />{o.address1}{o.address2 && <>, {o.address2}</>}<br />{o.postcode} {o.city}, {o.state}<br />{o.phone}</p>
          </div>
          <div>
            <p className="font-bold uppercase text-xs tracking-wider mb-1">Payment</p>
            <p>{o.paymentMethod === "cod" ? "Cash on delivery" : "Online payment"} · {o.paymentStatus === "paid" ? "Paid" : o.paymentMethod === "cod" ? "Pay on delivery" : o.paymentStatus}</p>
            <p className="mt-2 font-bold uppercase text-xs tracking-wider mb-1">Status</p>
            <p>{statusLabel[o.status]}</p>
          </div>
        </div>
      </div>
      <div className="text-center mt-8"><Link href="/collections/all" className="btn btn-outline">Continue shopping</Link></div>
    </div>
  );
}

function R({ l, r, bold }: { l: string; r: string; bold?: boolean }) {
  return <div className={`flex justify-between ${bold ? "font-extrabold text-base pt-1" : ""}`}><span>{l}</span><span>{r}</span></div>;
}
