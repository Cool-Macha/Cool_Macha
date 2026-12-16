import { NextResponse } from "next/server";
import { listProducts } from "@/lib/catalog";

// GET /api/products?slugs=a,b,c  – used by the wishlist page
export async function GET(req: Request) {
  const slugs = (new URL(req.url).searchParams.get("slugs") || "").split(",").filter(Boolean).slice(0, 100);
  if (!slugs.length) return NextResponse.json([]);
  const all = await listProducts({ limit: 500 });
  return NextResponse.json(all.filter((p) => slugs.includes(p.slug)));
}
