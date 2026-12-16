import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { ADULT_SIZES } from "@/lib/sizes";
import type { ProductFormData } from "./product-form";

export async function formOptions() {
  const db = await getDb();
  const [categories, collections] = await Promise.all([
    db.select({ id: schema.categories.id, name: schema.categories.name }).from(schema.categories).orderBy(asc(schema.categories.sort)),
    db.select({ id: schema.collections.id, name: schema.collections.name }).from(schema.collections).orderBy(asc(schema.collections.sort)),
  ]);
  return { categories, collections };
}

export async function loadProductForm(id: number): Promise<ProductFormData | null> {
  const db = await getDb();
  const [p] = await db.select().from(schema.products).where(eq(schema.products.id, id));
  if (!p) return null;
  const vs = await db.select().from(schema.variants).where(eq(schema.variants.productId, id)).orderBy(asc(schema.variants.sort));
  const cs = await db.select().from(schema.productCollections).where(eq(schema.productCollections.productId, id));
  return { ...p, collectionIds: cs.map((c) => c.collectionId), sizes: vs.map((v) => ({ size: v.size, stock: v.stock })) };
}

export const emptyProduct: ProductFormData = {
  name: "", slug: "", description: "", categoryId: null, price: 0, compareAtPrice: null, colorName: "", colorHex: "#111111",
  gender: "unisex", images: [], videoUrl: null, tags: "", isTrending: false, isBestseller: false, isActive: true, collectionIds: [],
  sizes: ADULT_SIZES.map((s) => ({ size: s, stock: 10 })),
};
