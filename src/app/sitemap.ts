import type { MetadataRoute } from "next";
import { getCategories, getCollections, listProducts } from "@/lib/catalog";
import { pages } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [products, cats, cols] = await Promise.all([listProducts({ limit: 1000 }), getCategories(), getCollections()]);
  return [
    { url: base, priority: 1 },
    ...[...cats, ...cols].map((c) => ({ url: `${base}/collections/${c.slug}`, priority: 0.8 })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, priority: 0.7 })),
    ...Object.keys(pages).map((s) => ({ url: `${base}/pages/${s}`, priority: 0.3 })),
  ];
}
