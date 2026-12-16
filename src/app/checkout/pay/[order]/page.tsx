import { notFound, redirect } from "next/navigation";
import { loadOrderForViewer } from "@/lib/order-view";
import { cancelOrder, markOrderPaid } from "@/lib/orders";
import { hitpayEnabled } from "@/lib/hitpay";
import { rm } from "@/lib/money";

// Pretend payment page, only used when HitPay keys are NOT configured (local testing).
type Props = { params: Promise<{ order: string }>; searchParams: Promise<{ k?: string }> };

export default async function TestPayPage({ params, searchParams }: Props) {
  if (hitpayEnabled()) notFound();
  const { order: num } = await params;
  const { k } = await searchParams;
  const data = await loadOrderForViewer(num, k);
  if (!data) notFound();
  const { order } = data;
  const back = `/orders/${num}?k=${order.accessKey}&placed=1`;

  async function pay() {
    "use server";
    if (hitpayEnabled()) return;
    await markOrderPaid(num, `TEST-${Date.now()}`);
    redirect(back);
  }
  async function fail() {
    "use server";
    if (hitpayEnabled()) return;
    await cancelOrder(order.id, "failed");
    redirect(back);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="bg-white rounded-2xl border-2 border-dashed border-marigold p-8 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-marigold-dark">Test payment page</p>
        <h1 className="font-display text-4xl mt-2">{rm(order.total)}</h1>
        <p className="text-sm text-muted mt-1">Order {order.orderNumber}</p>
        <p className="text-sm mt-4">In the live store this is HitPay's page, where customers choose FPX, DuitNow QR, card or e-wallet.</p>
        <div className="mt-8 space-y-3">
          <form action={pay}><button className="btn btn-primary w-full">Simulate successful payment</button></form>
          <form action={fail}><button className="btn btn-outline w-full">Simulate failed payment</button></form>
        </div>
      </div>
    </div>
  );
}
