"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart, useWishlist } from "./providers";
import { announcements, mainNav } from "@/lib/site";

export function AnnouncementBar() {
  const text = announcements.join("     ✦     ");
  return (
    <div className="bg-marigold text-ink text-xs font-semibold overflow-hidden whitespace-nowrap">
      <div className="flex animate-marquee w-max py-2">
        <span className="px-8">{text}</span>
        <span className="px-8" aria-hidden>{text}</span>
      </div>
    </div>
  );
}

export function Header({ user }: { user: { name: string; role: string } | null }) {
  const { count, setOpen } = useCart();
  const { slugs } = useWishlist();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 h-16 md:h-20 flex items-center gap-3">
        <button className="lg:hidden p-2 -ml-2" onClick={() => setMenu(true)} aria-label="Open menu">
          <Menu className="size-6" />
        </button>
        <Link href="/" className="shrink-0" aria-label="Cool Macha home">
          <Image src="/brand/logo-white.png" alt="Cool Macha" width={120} height={92} className="h-11 md:h-14 w-auto" priority />
        </Link>
        <nav className="hidden lg:flex items-center gap-5 ml-6 text-[13px] font-semibold uppercase tracking-wide">
          {mainNav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`relative hover:text-marigold transition ${pathname === n.href ? "text-marigold" : ""} ${"hot" in n && n.hot ? "text-chilli" : ""}`}
            >
              {n.label}
              {"badge" in n && n.badge && (
                <span className="absolute -top-3 -right-4 text-[9px] bg-marigold text-ink px-1.5 rounded-full normal-case">{n.badge}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:gap-2">
          <button className="p-2 hover:text-marigold" onClick={() => setSearch((s) => !s)} aria-label="Search">
            <Search className="size-5" />
          </button>
          <Link href={user ? (user.role === "admin" ? "/admin" : "/account") : "/account/login"} className="p-2 hover:text-marigold" aria-label="Account">
            <User className="size-5" />
          </Link>
          <Link href="/wishlist" className="p-2 hover:text-marigold relative" aria-label="Wishlist">
            <Heart className="size-5" />
            {slugs.length > 0 && <Badge n={slugs.length} />}
          </Link>
          <button className="p-2 hover:text-marigold relative" onClick={() => setOpen(true)} aria-label="Cart">
            <ShoppingBag className="size-5" />
            {count > 0 && <Badge n={count} />}
          </button>
        </div>
      </div>

      {search && (
        <form
          className="border-t border-white/10 bg-ink"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <div className="mx-auto max-w-3xl px-4 py-3 flex gap-2">
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search tees, hoodies, dialogues…"
              className="flex-1 bg-white text-ink rounded-full px-5 py-2.5 outline-none"
            />
            <button className="btn btn-accent !py-2.5">Search</button>
          </div>
        </form>
      )}

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenu(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-80 max-w-[85%] bg-cream text-ink p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <Image src="/brand/logo-black.png" alt="Cool Macha" width={90} height={70} className="h-12 w-auto" />
              <button onClick={() => setMenu(false)} aria-label="Close menu"><X /></button>
            </div>
            <nav className="flex flex-col">
              {[{ label: "Shop All", href: "/collections/all" }, ...mainNav, { label: "Shop for Men", href: "/collections/men" }, { label: "Shop for Women", href: "/collections/women" }].map((n) => (
                <Link key={n.href} href={n.href} className="py-3 border-b border-line font-semibold uppercase text-sm">
                  {n.label}
                </Link>
              ))}
              <Link href={user ? "/account" : "/account/login"} className="py-3 font-semibold uppercase text-sm">
                {user ? "My Account" : "Login / Register"}
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -top-0.5 -right-0.5 bg-marigold text-ink text-[10px] font-bold min-w-[18px] h-[18px] rounded-full grid place-items-center">
      {n}
    </span>
  );
}
