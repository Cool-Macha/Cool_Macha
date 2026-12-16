import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Star } from "lucide-react";
import { Gallery } from "@/components/gallery";
import { ProductBuy } from "@/components/product-buy";
import { ReviewForm } from "@/components/review-form";
import { ProductCarousel } from "@/components/carousel";
import { getProduct, listProducts } from "@/lib/catalog";
import { discountPct, rm } from "@/lib/money";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: "Not found" };
  return { title: p.name, description: p.description.slice(0, 160), openGraph: { images: p.images.slice(0, 1) } };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const related = await listProducts({ category: p.category?.slug, excludeId: p.id, limit: 10 });
  const off = discountPct(p.price, p.compareAtPrice);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.images,
    description: p.description,
    brand: { "@type": "Brand", name: "Cool Macha" },
    offers: {
      "@type": "Offer",
      priceCurrency: "MYR",
      price: (p.price / 100).toFixed(2),
      availability: p.variants.some((v) => v.stock > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(p.reviews.length ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating.toFixed(1), reviewCount: p.reviews.length } } : {}),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-xs text-muted mb-6">
        <Link href="/" className="hover:underline">Home</Link> /{" "}
        {p.category && <><Link href={`/collections/${p.category.slug}`} className="hover:underline">{p.category.name}</Link> / </>}
        <span className="text-ink">{p.name}</span>
      </nav>
      <div className="grid md:grid-cols-2 gap-8 lg:gap-14">
        <Gallery images={p.images} name={p.name} />
        <div>
          <div className="flex flex-wrap gap-2">
            {p.collections.map((c) => (
              <Link key={c.slug} href={`/collections/${c.slug}`} className="text-[11px] font-bold uppercase bg-sand rounded-full px-3 py-1 hover:bg-marigold">{c.name}</Link>
            ))}
          </div>
          <h1 className="font-display text-4xl md:text-5xl mt-3 leading-none">{p.name}</h1>
          <a href="#reviews" className="mt-3 flex items-center gap-1 text-sm">
            {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-4 ${n <= Math.round(p.rating) ? "fill-marigold text-marigold" : "text-line"}`} />)}
            <span className="ml-1 text-muted">{p.reviews.length ? `${p.rating.toFixed(1)} · ${p.reviews.length} review${p.reviews.length === 1 ? "" : "s"}` : "No reviews yet"}</span>
          </a>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{rm(p.price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-muted line-through">{rm(p.compareAtPrice!)}</span>
                <span className="bg-chilli text-white text-xs font-bold px-2 py-1 rounded-full">Save {off}%</span>
              </>
            )}
          </div>
          <p className="text-xs text-muted mt-1">Price includes tax. Shipping calculated at checkout.</p>
          <p className="text-sm mt-2">Colour: <b>{p.colorName}</b></p>

          <ProductBuy
            product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0], categorySlug: p.category?.slug ?? "" }}
            variants={p.variants.map((v) => ({ id: v.id, size: v.size, stock: v.stock }))}
          />

          <div className="mt-8 divide-y divide-line border-y border-line">
            <Details title="Description" open><p className="whitespace-pre-line">{p.description}</p></Details>
            <Details title="Shipping">
              <p>West Malaysia RM8 (free above RM150), 2–4 working days. Sabah, Sarawak & Labuan RM15 (free above RM250), 4–7 working days. Cash on delivery available in West Malaysia.</p>
            </Details>
            <Details title="Returns & exchange">
              <p>Wrong size? Exchange within 7 days of delivery. Items must be unworn with tags. See our <Link href="/pages/returns" className="underline">returns policy</Link>.</p>
            </Details>
            <Details title="Care">
              <p>Wash inside out in cold water. Do not iron directly on the print. Hang dry in shade.</p>
            </Details>
          </div>
        </div>
      </div>

      <section id="reviews" className="mt-16 scroll-mt-24">
        <h2 className="font-display text-3xl md:text-4xl mb-6">Customer Reviews</h2>
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {p.reviews.map((r) => (
            <div key={r.id} className="bg-white border border-line rounded-2xl p-5">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-4 ${n <= r.rating ? "fill-marigold text-marigold" : "text-line"}`} />)}
              </div>
              <p className="mt-2 text-sm">{r.body}</p>
              <p className="mt-2 text-xs text-muted font-semibold">{r.name} · {r.createdAt.toLocaleDateString("en-MY")}</p>
            </div>
          ))}
          {p.reviews.length === 0 && <p className="text-muted">Be the first to review this one.</p>}
        </div>
        <ReviewForm productId={p.id} slug={p.slug} />
      </section>

      <ProductCarousel title="You may also like" products={related} />
    </div>
  );
}

function Details({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group py-4">
      <summary className="cursor-pointer list-none flex justify-between font-bold uppercase text-sm tracking-wide">
        {title}<span className="group-open:rotate-45 transition text-xl leading-none">+</span>
      </summary>
      <div className="mt-3 text-sm text-ink/80 leading-relaxed">{children}</div>
    </details>
  );
}
