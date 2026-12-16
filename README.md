# Cool Macha – Ultimate Mass Wear

Online store for **Cool Macha**, premium Tamil cinema inspired T-shirts, built for Malaysia.

- Prices in **RM**, all 16 Malaysian states, West vs East Malaysia shipping rates
- Payments through **HitPay**: FPX, DuitNow QR, Visa/Mastercard, Touch 'n Go, GrabPay, ShopeePay
- **Cash on delivery** for West Malaysia (with COD fee and order limit)
- Built with Next.js 16, Tailwind CSS 4 and Postgres (Drizzle ORM), and meant to be deployed on Cloudflare

## Features

**Storefront**
- Announcement bar, sticky header with mega-menu, search, wishlist and cart counters
- Home page: hero slider, trust strip, shop by category, Trending Now, collection tiles, All Time Best Sellers, Mystery Sale banner, Shop for Men / Women, Watch & Shop (video cards), #MachaArmy socials
- Collection pages with filters (size, price, category, men/women/kids) and sorting
- Product page: gallery, size picker with stock, size guide, low-stock warning, Add to cart / Buy it now, reviews (customers can post), related products, SEO product data
- Slide-out cart with free-shipping progress bar, cart page, wishlist
- Checkout: Malaysian address form, phone validation (+60), discount codes, live shipping/COD calculation
- Order tracking page (Confirmed, Packed, Shipped, Delivered, plus courier tracking number)
- Customer accounts: register, log in, order history
- Policy pages: About, Contact, FAQ, Shipping, Returns, Size Guide, Privacy (PDPA), Terms
- `sitemap.xml` and `robots.txt`

**Admin panel** (`/admin`)
- Dashboard: monthly revenue, orders to ship, low-stock list
- Orders: filter, search, update status / payment / courier + tracking, WhatsApp link to customer; cancelling restocks items
- Products: add/edit, upload images, sizes & stock, collections, Trending/Best Seller flags, hide/show
- Discount codes: % or RM off, minimum spend, on/off

## Run it locally

Requires **Node.js 22 LTS** (20.12 or newer works).

```bash
npm install
cp .env.example .env.local      # defaults work for local testing
npm run db:setup                # creates tables, loads 26 demo products + admin account
npm run dev                     # open http://localhost:3000
```

No database server is needed locally: an embedded Postgres (PGlite) is stored in `./.data`.
To start fresh: `npm run db:reset`.

**Admin login (local):** `admin@coolmacha.my` / `ChangeMe123!` (set your own in `.env.local` before running `db:setup`).

**Test payments:** while `HITPAY_API_KEY` is empty, "Pay online" goes to a test page where you can simulate a successful or failed payment. Try code `MACHA10` for 10% off.

## Brand colours

Defined once in `src/app/globals.css` (`@theme`). Change them there to re-theme the whole site.

| Name | Hex | Used for |
|---|---|---|
| Ink | `#111111` | Logo black, header, footer, main buttons |
| Marigold | `#F5B700` | Accent: announcement bar, highlights, call-to-action |
| Cream | `#FBF6EC` | Page background |
| Sand | `#EFE7D6` | Cards and panels |
| Chilli | `#E63946` | Sale badges, alerts |

Fonts: **Anton** (headings, poster style) and **Montserrat** (body, matches the brand sheet).

## Project layout

```
src/app/               pages (storefront, checkout, account, admin, API)
src/components/        header, footer, cart, product card, carousel…
src/lib/site.ts        store settings: shipping rates, COD, menu, banners, socials
src/lib/db/schema.ts   database tables
src/lib/hitpay.ts      payment integration
src/lib/pages.tsx      policy page text
data/catalog.json      demo products
scripts/               database setup + demo image generator
public/brand/          Cool Macha logo (black and white versions)
```

## Demo products

The 26 products and their mockup images are **placeholders** with original lettering. Replace them with real products and photos from the admin panel before launch. To regenerate the mockups (optional, needs Python): `pip install cairocffi pillow fonttools brotli && npm run images`.

## Before going live (Cloudflare)

1. Postgres database (e.g. Neon, Singapore region), then set `DATABASE_URL` and run `npm run db:setup`
2. Cloudflare R2 bucket for admin image uploads (`src/lib/storage.ts`)
3. HitPay account: set `HITPAY_API_KEY`, `HITPAY_SALT`, `HITPAY_SANDBOX=false`, and register the webhook `https://YOUR-DOMAIN/api/webhooks/hitpay` (event `payment_request.completed`)
4. Set a long random `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, and a real admin password
5. Update `src/lib/site.ts` (WhatsApp number, email, social links) and review policy texts in `src/lib/pages.tsx`
6. Order confirmation emails (e.g. Resend) and Cloudflare Turnstile on login/reviews
