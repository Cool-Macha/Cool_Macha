"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, notInArray } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { cancelOrder } from "@/lib/orders";
import { saveUpload } from "@/lib/storage";

async function guard() {
  if (!(await requireAdmin())) throw new Error("Not allowed");
  return getDb();
}

// ---------- Orders ----------
export async function updateOrder(fd: FormData) {
  const db = await guard();
  const id = Number(fd.get("id"));
  const status = String(fd.get("status"));
  if (status === "cancelled") {
    await cancelOrder(id, "pending");
  } else {
    const paymentStatus = String(fd.get("paymentStatus") || "");
    await db
      .update(schema.orders)
      .set({
        status,
        trackingNumber: String(fd.get("trackingNumber") || "") || null,
        courier: String(fd.get("courier") || "") || null,
        ...(paymentStatus ? { paymentStatus } : {}),
        updatedAt: new Date(),
      })
      .where(eq(schema.orders.id, id));
  }
  revalidatePath(`/admin/orders/${id}`);
}

// ---------- Products ----------
export async function saveProduct(_: { error: string }, fd: FormData): Promise<{ error: string }> {
  const db = await guard();
  const id = Number(fd.get("id")) || null;
  const name = String(fd.get("name") || "").trim();
  const slug = String(fd.get("slug") || "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") ||
    name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const price = Math.round(Number(fd.get("price")) * 100);
  const compare = Number(fd.get("compareAtPrice")) ? Math.round(Number(fd.get("compareAtPrice")) * 100) : null;
  if (!name || !slug || !price) return { error: "Name and price are required." };

  let images = String(fd.get("images") || "").split("\n").map((s) => s.trim()).filter(Boolean);
  try {
    for (const f of fd.getAll("uploads")) if (f instanceof File && f.size > 0) images.push(await saveUpload(f));
  } catch (e) {
    return { error: (e as Error).message };
  }
  images = [...new Set(images)];

  const values = {
    name,
    slug,
    description: String(fd.get("description") || ""),
    categoryId: Number(fd.get("categoryId")) || null,
    price,
    compareAtPrice: compare,
    colorName: String(fd.get("colorName") || ""),
    colorHex: String(fd.get("colorHex") || "#111111"),
    gender: String(fd.get("gender") || "unisex"),
    images,
    videoUrl: String(fd.get("videoUrl") || "") || null,
    tags: String(fd.get("tags") || ""),
    isTrending: fd.get("isTrending") === "on",
    isBestseller: fd.get("isBestseller") === "on",
    isActive: fd.get("isActive") === "on",
  };

  let productId = id;
  try {
    if (id) await db.update(schema.products).set(values).where(eq(schema.products.id, id));
    else [{ id: productId }] = await db.insert(schema.products).values(values).returning({ id: schema.products.id });
  } catch {
    return { error: "That URL slug is already used by another product." };
  }

  // Sizes: lines like "M=12"
  const sizes = String(fd.get("sizes") || "")
    .split("\n")
    .map((l) => l.split("=").map((s) => s.trim()))
    .filter(([s]) => s)
    .map(([size, stock], k) => ({ size, stock: Math.max(0, Number(stock) || 0), sort: k }));
  for (const s of sizes) {
    await db
      .insert(schema.variants)
      .values({ productId: productId!, ...s })
      .onConflictDoUpdate({ target: [schema.variants.productId, schema.variants.size], set: { stock: s.stock, sort: s.sort } });
  }
  const keep = sizes.map((s) => s.size);
  await db.delete(schema.variants).where(and(eq(schema.variants.productId, productId!), keep.length ? notInArray(schema.variants.size, keep) : undefined));

  const colIds = fd.getAll("collections").map(Number).filter(Boolean);
  await db.delete(schema.productCollections).where(eq(schema.productCollections.productId, productId!));
  if (colIds.length) await db.insert(schema.productCollections).values(colIds.map((c) => ({ productId: productId!, collectionId: c })));

  revalidatePath("/", "layout");
  redirect(`/admin/products/${productId}?saved=1`);
}

// ---------- Coupons ----------
export async function createCoupon(fd: FormData) {
  const db = await guard();
  const code = String(fd.get("code") || "").trim().toUpperCase();
  const kind = fd.get("kind") === "fixed" ? "fixed" : "percent";
  const raw = Number(fd.get("value"));
  if (!code || !raw) return;
  await db
    .insert(schema.coupons)
    .values({ code, kind, value: kind === "fixed" ? Math.round(raw * 100) : Math.round(raw), minSubtotal: Math.round(Number(fd.get("minSubtotal") || 0) * 100) })
    .onConflictDoNothing();
  revalidatePath("/admin/coupons");
}

export async function toggleCoupon(fd: FormData) {
  const db = await guard();
  const id = Number(fd.get("id"));
  const [c] = await db.select().from(schema.coupons).where(eq(schema.coupons.id, id));
  if (c) await db.update(schema.coupons).set({ isActive: !c.isActive }).where(eq(schema.coupons.id, id));
  revalidatePath("/admin/coupons");
}

