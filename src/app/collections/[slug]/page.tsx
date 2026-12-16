import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Filters, SortSelect } from "@/components/filters";
import { ProductCard } from "@/components/product-card";
import { getCategories, listProducts, resolveListing, type Filters as F } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await resolveListing((await params).slug);
  return { title: l?.title ?? "Collection" };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const listing = await resolveListing(slug);
  if (!listing) notFound();

  const f: F = { sort: (sp.sort as F["sort"]) ?? "featured" };
  if (listing.kind === "category") f.category = listing.value;
  if (listing.kind === "collection") f.collection = listing.value;
  if (listing.kind === "gender") f.gender = listing.value;
  if (typeof sp.category === "string") f.category = sp.category;
  if (typeof sp.gender === "string") f.gender = sp.gender;
  const sizes = sp.size ? (Array.isArray(sp.size) ? sp.size : [sp.size]) : [];
  if (sizes.length) f.sizes = sizes;
  if (typeof sp.price === "string") {
    const [a, b] = sp.price.split("-");
    if (a) f.min = Number(a) * 100;
    if (b) f.max = Number(b) * 100;
  }
  const [products, categories] = await Promise.all([listProducts(f), getCategories()]);

  return (
    <div>
      <div className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
          <h1 className="font-display text-5xl md:text-7xl">{listing.title}</h1>
          {listing.blurb && <p className="mt-2 text-white/70 max-w-xl">{listing.blurb}</p>}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 flex flex-col lg:flex-row gap-6 lg:gap-10">
        <Suspense>
          <Filters categories={categories} showCategory={listing.kind !== "category"} />
        </Suspense>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6 gap-3">
            <p className="text-sm text-muted">{products.length} products</p>
            <Suspense>
              <SortSelect />
            </Suspense>
          </div>
          {products.length === 0 ? (
            <p className="py-20 text-center text-muted">No products match these filters.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 md:gap-x-6">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
