import "server-only";

// HitPay: one integration for FPX, DuitNow QR, cards, Touch 'n Go, GrabPay, ShopeePay.
// Docs: https://docs.hitpayapp.com/apis/guide/online-payments

export function hitpayEnabled() {
  return Boolean(process.env.HITPAY_API_KEY);
}

function base() {
  return process.env.HITPAY_SANDBOX === "false" ? "https://api.hit-pay.com/v1" : "https://api.sandbox.hit-pay.com/v1";
}

export async function createPaymentRequest(input: {
  amountSen: number;
  email: string;
  name: string;
  phone: string;
  reference: string;
  redirectUrl: string;
}) {
  const body = new URLSearchParams({
    amount: (input.amountSen / 100).toFixed(2),
    currency: "MYR",
    email: input.email,
    name: input.name,
    phone: input.phone,
    purpose: `Cool Macha order ${input.reference}`,
    reference_number: input.reference,
    redirect_url: input.redirectUrl,
  });
  const res = await fetch(`${base()}/payment-requests`, {
    method: "POST",
    headers: {
      "X-BUSINESS-API-KEY": process.env.HITPAY_API_KEY!,
      "Content-Type": "application/x-www-form-urlencoded",
      "X-Requested-With": "XMLHttpRequest",
    },
    body,
  });
  if (!res.ok) throw new Error(`HitPay error ${res.status}: ${await res.text()}`);
  return (await res.json()) as { id: string; url: string; status: string };
}

/** Verify the Hitpay-Signature header: HMAC-SHA256 of the raw JSON body, keyed with the salt. */
export async function verifyWebhook(rawBody: string, signature: string | null) {
  const salt = process.env.HITPAY_SALT;
  if (!salt || !signature) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(salt), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody)));
  const hex = Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
  if (hex.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}
