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

## Deploying to Cloudflare (GitHub Actions)

Every push to `main` runs `.github/workflows/deploy.yml`, which:
1. type-checks the code
2. updates the database (migrations; demo products and admin account only on the very first run)
3. builds the site for Cloudflare Workers (`@opennextjs/cloudflare`)
4. creates the `cool-macha-media` R2 bucket for uploaded images (only once R2 is turned on)
5. deploys the Worker and uploads the app secrets

Pull requests run `.github/workflows/ci.yml` (type check + build) without deploying.

### One-time setup

**1. Database:** create a free Postgres database at [neon.tech](https://neon.tech), region **AWS Asia Pacific (Singapore)**. Copy the connection string.

**2. Cloudflare:**
- Account ID: Cloudflare dashboard → Workers & Pages → right-hand sidebar.
- R2 is **optional**. Without it, add product photos as image links in the admin panel. To turn on uploads later: enable R2 in the dashboard (asks for a card; free tier), uncomment `r2_buckets` in `wrangler.jsonc`, and push.
- API token: My Profile → API Tokens → Create Token → **"Edit Cloudflare Workers"** template. (Add *Workers R2 Storage: Edit* when you turn on R2.)

**3. GitHub:** repo → Settings → Environments → create **`production`**, then add:

| Type | Name | Value |
|---|---|---|
| Secret | `CLOUDFLARE_API_TOKEN` | token from step 2 |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | account ID from step 2 |
| Secret | `DATABASE_URL` | Neon connection string |
| Secret | `AUTH_SECRET` | long random text (e.g. `openssl rand -base64 32`) |
| Secret | `ADMIN_EMAIL` | your admin login email |
| Secret | `ADMIN_PASSWORD` | strong admin password |
| Secret | `HITPAY_API_KEY` | from HitPay (leave out until you have it; test payment page is used meanwhile) |
| Secret | `HITPAY_SALT` | from HitPay |
| Variable | `SITE_URL` | `https://cool-macha.<your-subdomain>.workers.dev` at first, later your domain |
| Variable | `HITPAY_SANDBOX` | `true` for testing, `false` when live |

**4. Deploy:** push to `main`, or Actions tab → *Deploy to Cloudflare* → *Run workflow*. The site URL is shown at the end of the Deploy step.

**5. Custom domain (later):** Cloudflare → Workers & Pages → `cool-macha` → Settings → Domains & Routes → add e.g. `coolmacha.my`. Then update the `SITE_URL` variable and redeploy.

**6. HitPay webhook:** HitPay Dashboard → Developers → Webhook Endpoints → add `https://YOUR-DOMAIN/api/webhooks/hitpay` (event `payment_request.completed`).

### Test the Cloudflare build on your computer

```bash
npm run cf:preview     # needs a real DATABASE_URL in .dev.vars
```

### Still to do before launch
- Update `src/lib/site.ts` (WhatsApp number, email, social links) and review policy texts in `src/lib/pages.tsx`
- Replace demo products with real ones
- Order confirmation emails (e.g. Resend) and Cloudflare Turnstile on login/reviews
