import Link from "next/link";
import { Play } from "lucide-react";
import type { ProductCard } from "@/lib/catalog";
import { rm } from "@/lib/money";

// Short video cards linked to products. Set a product's video URL in the admin to show the video;
// until then the product photo is shown with a play badge.
export function WatchAndShop({ products }: { products: (ProductCard & { videoUrl?: string | null })[] }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 mt-16">
      <h2 className="font-display text-3xl md:text-5xl mb-6">Watch & Shop</h2>
      <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x pb-2">
        {products.map((p) => (
          <Link key={p.id} href={`/products/${p.slug}`} className="snap-start shrink-0 w-44 md:w-56 group">
            <div className="relative aspect-[9/16] rounded-2xl overflow-hidden bg-ink">
              {p.videoUrl ? (
                <video src={p.videoUrl} muted loop autoPlay playsInline className="size-full object-cover" />
              ) : (
                <img src={p.images[0]} alt="" className="size-full object-cover scale-150 group-hover:scale-[1.6] transition duration-700" />
              )}
              <span className="absolute top-3 right-3 size-8 rounded-full bg-white/90 grid place-items-center"><Play className="size-4 fill-ink" /></span>
              <div className="absolute inset-x-2 bottom-2 bg-white rounded-xl p-2 flex items-center gap-2">
                <img src={p.images[1] ?? p.images[0]} alt="" className="size-10 rounded-lg object-cover" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{p.name}</p>
                  <p className="text-xs font-bold">{rm(p.price)}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
