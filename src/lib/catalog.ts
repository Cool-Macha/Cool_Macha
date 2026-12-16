import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { getDb, schema } from "./db";

const { products, categories, collections, productCollections, variants, reviews } = schema;

export type ProductCard = {
  id: number;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  colorName: string;
  videoUrl: string | null;
  sizes: { size: string; inStock: boolean }[];
  rating: number;
  reviewCount: number;
};

export type Filters = {
  category?: string;
  collection?: string;
  gender?: string;
  sizes?: string[];
  min?: number;
  max?: number;
  sort?: "featured" | "newest" | "price-asc" | "price-desc" | "bestselling";
  q?: string;
  trending?: boolean;
  bestseller?: boolean;
  limit?: number;
  excludeId?: number;
};

export async function listProducts(f: Filters = {}): Promise<ProductCard[]> {
  const db = await getDb();
  const where: SQL[] = [eq(products.isActive, true)];
  if (f.category) {
    where.push(sql`${products.categoryId} = (select id from categories where slug = ${f.category})`);
  }
  if (f.collection) {
    where.push(
      sql`${products.id} in (select pc.product_id from product_collections pc join collections c on c.id = pc.collection_id where c.slug = ${f.collection})`,
    );
  }
  if (f.gender) {
    where.push(inArray(products.gender, f.gender === "kids" ? ["kids"] : [f.gender, "unisex"]));
    // "Shop for Men/Women" shows clothing only, not posters or bags
    where.push(sql`${products.categoryId} not in (select id from categories where kind in ('poster', 'tote'))`);
  }
  if (f.min != null) where.push(gte(products.price, f.min));
  if (f.max != null) where.push(lte(products.price, f.max));
  if (f.trending) where.push(eq(products.isTrending, true));
  if (f.bestseller) where.push(eq(products.isBestseller, true));
  if (f.excludeId) where.push(sql`${products.id} <> ${f.excludeId}`);
  if (f.sizes?.length) {
    where.push(
      sql`${products.id} in (select product_id from variants where stock > 0 and size in (${sql.join(
        f.sizes.map((s) => sql`${s}`),
        sql`, `,
      )}))`,
    );
  }
  if (f.q) {
    const like = `%${f.q.trim()}%`;
    where.push(or(ilike(products.name, like), ilike(products.tags, like), ilike(products.description, like))!);
  }

  const order = {
    featured: [desc(products.isTrending), desc(products.isBestseller), asc(products.id)],
    newest: [desc(products.createdAt), desc(products.id)],
    "price-asc": [asc(products.price)],
    "price-desc": [desc(products.price)],
    bestselling: [desc(products.isBestseller), asc(products.id)],
  }[f.sort ?? "featured"];

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      price: products.price,
      compareAtPrice: products.compareAtPrice,
      images: products.images,
      colorName: products.colorName,
      videoUrl: products.videoUrl,
      rating: sql<number>`coalesce((select avg(rating)::float from reviews r where r.product_id = ${products.id} and r.is_approved), 0)`,
      reviewCount: sql<number>`(select count(*)::int from reviews r where r.product_id = ${products.id} and r.is_approved)`,
    })
    .from(products)
    .where(and(...where))
    .orderBy(...order)
    .limit(f.limit ?? 200);

  if (!rows.length) return [];
  const vs = await db
    .select({ productId: variants.productId, size: variants.size, stock: variants.stock })
    .from(variants)
    .where(inArray(variants.productId, rows.map((r) => r.id)))
    .orderBy(asc(variants.sort));
  return rows.map((r) => ({
    ...r,
    rating: Number(r.rating),
    reviewCount: Number(r.reviewCount),
    sizes: vs.filter((v) => v.productId === r.id).map((v) => ({ size: v.size, inStock: v.stock > 0 })),
  }));
}

export async function getProduct(slug: string) {
  const db = await getDb();
  const [p] = await db.select().from(products).where(and(eq(products.slug, slug), eq(products.isActive, true)));
  if (!p) return null;
  const [cat] = p.categoryId ? await db.select().from(categories).where(eq(categories.id, p.categoryId)) : [];
  const vs = await db.select().from(variants).where(eq(variants.productId, p.id)).orderBy(asc(variants.sort));
  const cols = await db
    .select({ slug: collections.slug, name: collections.name })
    .from(productCollections)
    .innerJoin(collections, eq(collections.id, productCollections.collectionId))
    .where(eq(productCollections.productId, p.id));
  const revs = await db
    .select()
    .from(reviews)
    .where(and(eq(reviews.productId, p.id), eq(reviews.isApproved, true)))
    .orderBy(desc(reviews.createdAt));
  const rating = revs.length ? revs.reduce((a, r) => a + r.rating, 0) / revs.length : 0;
  return { ...p, category: cat ?? null, variants: vs, collections: cols, reviews: revs, rating };
}

export async function getCategories() {
  const db = await getDb();
  return db.select().from(categories).orderBy(asc(categories.sort));
}

export async function getCollections() {
  const db = await getDb();
  return db.select().from(collections).orderBy(asc(collections.sort));
}

/** A /collections/[slug] URL can be a category, a curated collection, a gender, or "all". */
export async function resolveListing(slug: string) {
  if (slug === "all") return { kind: "all" as const, title: "All Products", blurb: "Every tee, hoodie and poster in the Cool Macha store." };
  const genders: Record<string, string> = { men: "Shop for Men", women: "Shop for Women" };
  if (genders[slug]) return { kind: "gender" as const, title: genders[slug], blurb: "", value: slug };
  const db = await getDb();
  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug));
  if (cat) return { kind: "category" as const, title: cat.name, blurb: "", value: slug };
  const [col] = await db.select().from(collections).where(eq(collections.slug, slug));
  if (col) return { kind: "collection" as const, title: col.name, blurb: col.blurb, value: slug };
  return null;
}
