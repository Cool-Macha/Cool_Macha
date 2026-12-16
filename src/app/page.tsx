import Link from "next/link";
import { BadgePercent, CreditCard, RefreshCw, Truck } from "lucide-react";
import { HeroSlider } from "@/components/hero";
import { ProductCarousel } from "@/components/carousel";
import { WatchAndShop } from "@/components/watch-and-shop";
import { FacebookIcon, InstagramIcon, TiktokIcon } from "@/components/icons";
import { listProducts } from "@/lib/catalog";
import { site } from "@/lib/site";

const categoryTiles = [
  { label: "T-Shirts", href: "/collections/t-shirts", img: "/products/vera-level-black-tee-1.webp" },
  { label: "Oversized", href: "/collections/oversized-tees", img: "/products/semma-mass-oversized-1.webp" },
  { label: "Full Sleeve", href: "/collections/full-sleeve", img: "/products/punch-dialogue-full-sleeve-1.webp" },
  { label: "Hoodies", href: "/collections/hoodies", img: "/products/cool-macha-hoodie-1.webp" },
  { label: "Kids", href: "/collections/kids", img: "/products/chinna-macha-kids-tee-1.webp" },
  { label: "Posters", href: "/collections/posters", img: "/products/first-day-first-show-poster-1.webp" },
];

const collectionTiles = [
  { label: "Mass Dialogues", href: "/collections/mass-dialogues", img: "/products/mass-entry-oversized-2.webp", tone: "bg-ink text-white" },
  { label: "Villain Era", href: "/collections/villain-era", img: "/products/villain-era-hoodie-2.webp", tone: "bg-chilli text-white" },
  { label: "Retro Kollywood", href: "/collections/retro-kollywood", img: "/products/retro-madras-full-sleeve-2.webp", tone: "bg-sand text-ink" },
  { label: "Macha Originals", href: "/collections/macha-originals", img: "/products/cool-macha-signature-mustard-2.webp", tone: "bg-marigold text-ink" },
];

export default async function Home() {
  const [trending, best, men, women] = await Promise.all([
    listProducts({ trending: true, limit: 12 }),
    listProducts({ bestseller: true, limit: 12 }),
    listProducts({ gender: "men", limit: 12 }),
    listProducts({ gender: "women", limit: 12 }),
  ]);

  return (
    <>
      <HeroSlider />

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {[
            [Truck, "Free shipping", "West Malaysia above RM150"],
            [CreditCard, "FPX, DuitNow & cards", "Secure payments"],
            [RefreshCw, "7-day exchange", "Easy size swaps"],
            [BadgePercent, "Cash on delivery", "Available in West Malaysia"],
          ].map(([Icon, t, s]: any) => (
            <div key={t} className="flex items-center gap-3">
              <span className="size-10 rounded-full bg-marigold grid place-items-center shrink-0"><Icon className="size-5" /></span>
              <div><p className="font-bold">{t}</p><p className="text-xs text-muted">{s}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 mt-14">
        <h2 className="font-display text-3xl md:text-5xl mb-6">Shop by Category</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 md:gap-5">
          {categoryTiles.map((c) => (
            <Link key={c.href} href={c.href} className="group text-center">
              <div className="aspect-square rounded-full overflow-hidden bg-sand border-4 border-transparent group-hover:border-marigold transition">
                <img src={c.img} alt="" className="size-full object-cover scale-125" />
              </div>
              <p className="mt-2 font-bold text-sm uppercase">{c.label}</p>
            </Link>
          ))}
        </div>
      </section>

      <ProductCarousel title="Trending Now" products={trending} href="/collections/all" />

      <section className="mx-auto max-w-7xl px-4 mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {collectionTiles.map((c) => (
          <Link key={c.href} href={c.href} className={`group relative overflow-hidden rounded-2xl aspect-[3/4] ${c.tone}`}>
            <img src={c.img} alt="" className="absolute inset-0 size-full object-cover opacity-90 group-hover:scale-105 transition duration-500" />
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white">
              <p className="font-display text-2xl md:text-3xl">{c.label}</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-marigold">Shop collection →</p>
            </div>
          </Link>
        ))}
      </section>

      <ProductCarousel title="All Time Best Sellers" products={best} href="/collections/all?sort=bestselling" />

      <section className="mx-auto max-w-7xl px-4 mt-16">
        <Link href="/collections/mystery-sale" className="block rounded-3xl bg-ink text-white overflow-hidden relative">
          <div className="px-8 py-12 md:py-16 md:px-14 relative z-10 max-w-xl">
            <p className="text-marigold text-xs font-bold uppercase tracking-[0.25em]">Limited stock</p>
            <p className="font-display text-5xl md:text-7xl mt-2">Mystery Sale</p>
            <p className="mt-3 text-white/80">Tees from RM25. Hoodies from RM79. New picks every week.</p>
            <span className="btn btn-accent mt-6">Shop the sale</span>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/2 hidden md:flex items-center justify-center font-display text-[16rem] text-marigold/15 select-none">??</div>
        </Link>
      </section>

      <ProductCarousel title="Shop for Men" products={men} href="/collections/men" />
      <ProductCarousel title="Shop for Women" products={women} href="/collections/women" />

      <WatchAndShop products={trending.slice(0, 6)} />

      <section className="mx-auto max-w-7xl px-4 mt-20 text-center">
        <h2 className="font-display text-4xl md:text-6xl">Join the #MachaArmy</h2>
        <p className="mt-3 text-muted max-w-lg mx-auto">Tag us wearing your Cool Macha fit and get featured. New drops land on our socials first.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={site.socials.tiktok} className="btn btn-primary"><TiktokIcon className="size-4" /> TikTok</a>
          <a href={site.socials.instagram} className="btn btn-primary"><InstagramIcon className="size-4" /> Instagram</a>
          <a href={site.socials.facebook} className="btn btn-primary"><FacebookIcon className="size-4" /> Facebook</a>
        </div>
      </section>
    </>
  );
}
