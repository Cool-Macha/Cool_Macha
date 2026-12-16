"use client";
import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "./product-card";
import type { ProductCard as P } from "@/lib/catalog";

export function ProductCarousel({ title, products, href }: { title: string; products: P[]; href?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 mt-16">
      <div className="flex items-end justify-between gap-4 mb-6">
        <h2 className="font-display text-3xl md:text-5xl">{title}</h2>
        <div className="flex items-center gap-2">
          {href && <Link href={href} className="text-sm font-semibold underline underline-offset-4 mr-2 hidden sm:inline">View all</Link>}
          <button onClick={() => scroll(-1)} className="size-10 rounded-full border-2 border-ink grid place-items-center hover:bg-ink hover:text-white" aria-label="Previous"><ChevronLeft className="size-5" /></button>
          <button onClick={() => scroll(1)} className="size-10 rounded-full border-2 border-ink grid place-items-center hover:bg-ink hover:text-white" aria-label="Next"><ChevronRight className="size-5" /></button>
        </div>
      </div>
      <div ref={ref} className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
        {products.map((p) => (
          <div key={p.id} className="snap-start shrink-0 w-[46%] sm:w-[31%] lg:w-[23%]">
            <ProductCard p={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
