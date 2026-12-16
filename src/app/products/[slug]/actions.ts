"use server";
import { revalidatePath } from "next/cache";
import { getDb, schema } from "@/lib/db";

export async function submitReview(_: { ok: boolean; error: string }, fd: FormData) {
  const productId = Number(fd.get("productId"));
  const rating = Math.max(1, Math.min(5, Number(fd.get("rating")) || 5));
  const name = String(fd.get("name") || "").trim().slice(0, 40);
  const body = String(fd.get("body") || "").trim().slice(0, 600);
  if (!productId || !name || !body) return { ok: false, error: "Please fill in your name and review." };
  const db = await getDb();
  await db.insert(schema.reviews).values({ productId, rating, name, body });
  revalidatePath(`/products/${fd.get("slug")}`);
  return { ok: true, error: "" };
}
