import { site, shippingConfig } from "./site";
import { sizeChart } from "./sizes";

// Store policy pages. NOTE: have these reviewed for your business before launch
// (SSM number, exact return terms, PDPA notice details).

const rmv = (s: number) => `RM${s / 100}`;

export const pages: Record<string, { title: string; body: React.ReactNode }> = {
  about: {
    title: "About Cool Macha",
    body: (
      <>
        <p>Cool Macha is a Malaysian streetwear label for people who grew up cheering in single-screen theatres, quoting punch dialogues with friends and waiting for the hero's intro BGM.</p>
        <p>We design original, Tamil cinema inspired graphics and print them on premium combed cotton, in sizes from S all the way to 5XL, because mass wear should fit everyone.</p>
        <p>Designed in Kuala Lumpur. Shipped across Malaysia.</p>
      </>
    ),
  },
  contact: {
    title: "Contact Us",
    body: (
      <>
        <p>We usually reply within one working day (Mon–Fri, 10am–6pm MYT).</p>
        <ul>
          <li><b>Email:</b> <a href={`mailto:${site.email}`}>{site.email}</a></li>
          <li><b>WhatsApp:</b> {site.whatsapp}</li>
          <li><b>Location:</b> {site.address}</li>
        </ul>
        <p>For order questions, please include your order number (starts with CM).</p>
      </>
    ),
  },
  shipping: {
    title: "Shipping Policy",
    body: (
      <>
        <p>We ship to all states in Malaysia. Orders are packed and handed to our courier within 1–2 working days.</p>
        <table>
          <thead><tr><th>Region</th><th>Rate</th><th>Free shipping from</th><th>Delivery time</th></tr></thead>
          <tbody>
            <tr><td>West Malaysia</td><td>{rmv(shippingConfig.westRate)}</td><td>{rmv(shippingConfig.westFreeFrom)}</td><td>2–4 working days</td></tr>
            <tr><td>Sabah, Sarawak & Labuan</td><td>{rmv(shippingConfig.eastRate)}</td><td>{rmv(shippingConfig.eastFreeFrom)}</td><td>4–7 working days</td></tr>
          </tbody>
        </table>
        <p><b>Cash on delivery</b> is available in West Malaysia for orders up to {rmv(shippingConfig.codMaxTotal)}, with a {rmv(shippingConfig.codFee)} COD fee.</p>
        <p>You'll get a tracking number once your parcel ships. Delivery times can be longer during public holidays and big sale periods (11.11, 12.12, Hari Raya, Deepavali, Chinese New Year).</p>
      </>
    ),
  },
  returns: {
    title: "Returns & Exchanges",
    body: (
      <>
        <p>Wrong size? No problem. You can request an exchange within <b>7 days</b> of delivery.</p>
        <ul>
          <li>Items must be unworn, unwashed and have the original tags.</li>
          <li>Contact us with your order number and the size you need.</li>
          <li>Size exchanges are free for the first exchange per order; we cover the return shipping.</li>
          <li>Defective or wrong items are replaced or refunded in full.</li>
          <li>Mystery Sale items and posters are final sale unless defective.</li>
        </ul>
        <p>Approved refunds go back to the original payment method within 7–14 working days. COD refunds are sent by bank transfer.</p>
      </>
    ),
  },
  "size-guide": {
    title: "Size Guide",
    body: (
      <>
        <p>Measurements in inches, taken flat and doubled for chest. If you're between sizes, size up for a relaxed fit.</p>
        {(["regular", "oversized"] as const).map((k) => (
          <div key={k}>
            <h2>{k === "regular" ? "Classic T-Shirts" : "Oversized Tees"}</h2>
            <table>
              <thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead>
              <tbody>{sizeChart[k].map(([s, c, l]) => <tr key={s}><td>{s}</td><td>{c}</td><td>{l}</td></tr>)}</tbody>
            </table>
          </div>
        ))}
      </>
    ),
  },
  faq: {
    title: "FAQs",
    body: (
      <>
        <h2>How do I pay?</h2>
        <p>Online banking (FPX), DuitNow QR, Visa/Mastercard, Touch 'n Go eWallet, GrabPay and ShopeePay through our secure payment partner. Cash on delivery is available in West Malaysia.</p>
        <h2>When will my order arrive?</h2>
        <p>2–4 working days in West Malaysia, 4–7 in Sabah, Sarawak and Labuan.</p>
        <h2>Can I change my size?</h2>
        <p>Yes, within 7 days of delivery. See <a href="/pages/returns">Returns & Exchanges</a>.</p>
        <h2>Do you ship outside Malaysia?</h2>
        <p>Not yet. Singapore is coming soon.</p>
        <h2>Is the print durable?</h2>
        <p>We use crack-resistant prints. Wash inside out in cold water and avoid ironing directly on the print.</p>
      </>
    ),
  },
  privacy: {
    title: "Privacy Policy",
    body: (
      <>
        <p>This notice explains how Cool Macha processes your personal data in line with Malaysia's Personal Data Protection Act 2010 (PDPA).</p>
        <h2>What we collect</h2>
        <p>Your name, email, phone number and delivery address when you place an order or create an account, and basic device and usage data to keep the site working.</p>
        <h2>Why we use it</h2>
        <p>To process and deliver your orders, provide customer support, prevent fraud, and, only if you agree, send you news about drops and offers.</p>
        <h2>Who we share it with</h2>
        <p>Our payment provider (to take payment), courier partners (to deliver), and hosting providers. We never sell your data. Card details are handled by our payment provider and never stored by us.</p>
        <h2>Your rights</h2>
        <p>You can ask to access or correct your data, or withdraw consent for marketing, by emailing <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      </>
    ),
  },
  terms: {
    title: "Terms & Conditions",
    body: (
      <>
        <p>By using this website and placing an order, you agree to these terms.</p>
        <ul>
          <li>All prices are in Malaysian Ringgit (RM) and include applicable taxes.</li>
          <li>Orders are confirmed once payment is received (or once accepted for cash on delivery).</li>
          <li>We may cancel and refund an order if an item is out of stock or a pricing error occurred.</li>
          <li>Product colours may vary slightly from what you see on screen.</li>
          <li>All designs are the property of Cool Macha and may not be copied or resold.</li>
        </ul>
      </>
    ),
  },
};
