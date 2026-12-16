"use client";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, Tag } from "lucide-react";
import { useCart } from "@/components/providers";
import { rm } from "@/lib/money";
import { malaysianStates, shippingConfig } from "@/lib/site";
import { getQuote, placeOrder } from "./actions";

type Q = Awaited<ReturnType<typeof getQuote>>;

export function CheckoutForm({ prefill, loggedIn, testMode }: { prefill: Record<string, string>; loggedIn: boolean; testMode: boolean }) {
  const { items, count } = useCart();
  const router = useRouter();
  const [form, setForm] = useState<Record<string, string>>({ paymentMethod: "online", state: "", coupon: "", ...prefill });
  const [couponInput, setCouponInput] = useState("");
  const [q, setQ] = useState<Q>(null);
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null);
  const [pending, start] = useTransition();
  const lines = items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }));
  const linesKey = JSON.stringify(lines);

  useEffect(() => {
    if (!lines.length) return setQ(null);
    getQuote(lines, form.state, form.coupon, form.paymentMethod as "online" | "cod").then(setQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linesKey, form.state, form.coupon, form.paymentMethod]);

  useEffect(() => {
    if (q && !q.codAvailable && form.paymentMethod === "cod") setForm((f) => ({ ...f, paymentMethod: "online" }));
  }, [q, form.paymentMethod]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (count === 0)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-5xl">Your cart is empty</h1>
        <Link href="/collections/all" className="btn btn-primary mt-8">Shop now</Link>
      </div>
    );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await placeOrder(form, lines);
      if (!res.ok) {
        setError({ msg: res.error, field: res.field });
        document.getElementById(res.field ? `f-${res.field}` : "checkout-error")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (res.redirect.startsWith("http")) window.location.href = res.redirect;
      else router.push(res.redirect);
    });
  }

  const field = (k: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={props.className}>
      <label className="label" htmlFor={`f-${k}`}>{label}</label>
      <input id={`f-${k}`} value={form[k] ?? ""} onChange={set(k)} {...props} className={`input ${error?.field === k ? "!border-chilli" : ""}`} />
    </div>
  );

  return (
    <form onSubmit={submit} className="mx-auto max-w-6xl px-4 py-10 grid lg:grid-cols-[1fr_400px] gap-10">
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-5xl">Checkout</h1>
          {!loggedIn && <Link href="/account/login?next=/checkout" className="text-sm underline font-semibold">Have an account? Log in</Link>}
        </div>

        <section className="space-y-4">
          <h2 className="font-display text-2xl">Contact</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {field("email", "Email", { type: "email", required: true, autoComplete: "email" })}
            {field("phone", "Mobile number", { type: "tel", required: true, placeholder: "012-345 6789", autoComplete: "tel" })}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl">Delivery address</h2>
          {field("name", "Full name", { required: true, autoComplete: "name" })}
          {field("address1", "Address", { required: true, placeholder: "House no, street, taman", autoComplete: "address-line1" })}
          {field("address2", "Apartment, unit, etc. (optional)", { autoComplete: "address-line2" })}
          <div className="grid sm:grid-cols-3 gap-4">
            {field("postcode", "Postcode", { required: true, inputMode: "numeric", maxLength: 5, autoComplete: "postal-code" })}
            {field("city", "City", { required: true, autoComplete: "address-level2" })}
            <div>
              <label className="label" htmlFor="f-state">State</label>
              <select id="f-state" required value={form.state} onChange={set("state")} className={`input ${error?.field === "state" ? "!border-chilli" : ""}`}>
                <option value="">Select…</option>
                {malaysianStates.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="f-notes">Order notes (optional)</label>
            <textarea id="f-notes" rows={2} value={form.notes ?? ""} onChange={set("notes")} className="input" placeholder="e.g. leave with guard house" />
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl">Payment</h2>
          <PayOption checked={form.paymentMethod === "online"} onSelect={() => setForm((f) => ({ ...f, paymentMethod: "online" }))} title="Pay online" sub="FPX online banking, DuitNow QR, Visa / Mastercard, Touch 'n Go, GrabPay, ShopeePay" />
          <PayOption
            checked={form.paymentMethod === "cod"}
            disabled={!!q && !q.codAvailable}
            onSelect={() => setForm((f) => ({ ...f, paymentMethod: "cod" }))}
            title={`Cash on delivery (+${rm(shippingConfig.codFee)})`}
            sub={q && !q.codAvailable ? "Not available for Sabah, Sarawak, Labuan or orders above RM500" : "Pay the rider in cash. West Malaysia only."}
          />
          {testMode && form.paymentMethod === "online" && (
            <p className="text-xs bg-marigold/30 rounded-lg p-3">Test mode: HitPay keys aren't set, so you'll see a pretend payment page instead of the real one.</p>
          )}
        </section>
      </div>

      <aside className="lg:sticky lg:top-28 h-fit bg-white border border-line rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-2xl">Order summary</h2>
        <div className="space-y-3 max-h-72 overflow-y-auto">
          {items.map((i) => (
            <div key={i.variantId} className="flex gap-3 items-center">
              <div className="relative">
                <img src={i.image} alt="" className="w-14 h-16 object-cover rounded-lg bg-sand" />
                <span className="absolute -top-2 -right-2 bg-ink text-white text-[10px] size-5 rounded-full grid place-items-center">{i.quantity}</span>
              </div>
              <div className="flex-1 min-w-0 text-sm">
                <p className="font-semibold truncate">{i.name}</p>
                <p className="text-muted text-xs">Size {i.size}</p>
              </div>
              <p className="text-sm font-semibold">{rm((q?.prices[i.variantId] ?? i.price) * i.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-2">
          <div className="relative flex-1">
            <Tag className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder="Discount code" className="input !pl-9" />
          </div>
          <button type="button" onClick={() => setForm((f) => ({ ...f, coupon: couponInput }))} className="btn btn-outline !py-2 !px-4">Apply</button>
        </div>
        {q?.couponError && <p className="text-chilli text-xs">{q.couponError}</p>}
        {q?.couponApplied && <p className="text-leaf text-xs font-semibold">Code {q.couponApplied} applied</p>}

        <div className="border-t border-line pt-4 space-y-2 text-sm">
          <Row l="Subtotal" r={rm(q?.subtotal ?? 0)} />
          {!!q?.discount && <Row l="Discount" r={`−${rm(q.discount)}`} className="text-leaf" />}
          <Row l="Shipping" r={!form.state ? "Select state" : q?.shipping ? rm(q.shipping) : "FREE"} />
          {!!q?.codFee && <Row l="COD fee" r={rm(q.codFee)} />}
          <Row l="Total" r={rm(q?.total ?? 0)} className="text-lg font-extrabold pt-2 border-t border-line" />
          <p className="text-xs text-muted">Prices in RM, tax included.</p>
        </div>

        {q?.errors?.map((e) => <p key={e} className="text-chilli text-sm">{e}</p>)}
        {error && <p id="checkout-error" className="text-chilli text-sm font-semibold">{error.msg}</p>}

        <button disabled={pending || !q || q.errors.length > 0} className="btn btn-primary w-full !py-4">
          <Lock className="size-4" />
          {pending ? "Placing order…" : form.paymentMethod === "cod" ? "Place order" : `Pay ${rm(q?.total ?? 0)}`}
        </button>
        <p className="text-[11px] text-muted text-center">By placing your order you agree to our <Link href="/pages/terms" className="underline">terms</Link> and <Link href="/pages/privacy" className="underline">privacy policy</Link>.</p>
      </aside>
    </form>
  );
}

function Row({ l, r, className = "" }: { l: string; r: string; className?: string }) {
  return <div className={`flex justify-between ${className}`}><span>{l}</span><span>{r}</span></div>;
}

function PayOption(p: { checked: boolean; disabled?: boolean; onSelect: () => void; title: string; sub: string }) {
  return (
    <button type="button" disabled={p.disabled} onClick={p.onSelect} className={`w-full text-left flex gap-3 p-4 rounded-xl border-2 bg-white transition ${p.checked ? "border-ink" : "border-line"} disabled:opacity-50`}>
      <span className={`mt-0.5 size-5 shrink-0 rounded-full border-2 ${p.checked ? "border-ink bg-ink shadow-[inset_0_0_0_3px_#fff]" : "border-line"}`} />
      <span><span className="font-bold block">{p.title}</span><span className="text-xs text-muted">{p.sub}</span></span>
    </button>
  );
}
