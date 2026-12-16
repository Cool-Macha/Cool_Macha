"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { heroSlides } from "@/lib/site";

const themes = {
  dark: "bg-ink text-white",
  yellow: "bg-marigold text-ink",
  cream: "bg-sand text-ink",
} as const;

export function HeroSlider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % heroSlides.length), 6000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="relative overflow-hidden">
      {heroSlides.map((s, k) => (
        <div
          key={k}
          className={`${themes[s.theme]} transition-opacity duration-700 ${k === i ? "opacity-100 relative" : "opacity-0 absolute inset-0 pointer-events-none"}`}
        >
          <div className="mx-auto max-w-7xl px-4 grid md:grid-cols-2 items-center gap-6 min-h-[480px] md:min-h-[560px] py-10">
            <div>
              <p className={`text-xs font-bold uppercase tracking-[0.25em] ${s.theme === "dark" ? "text-marigold" : ""}`}>{s.eyebrow}</p>
              <h1 className="font-display text-6xl md:text-8xl leading-[0.95] mt-3 whitespace-pre-line">{s.title}</h1>
              <p className="mt-5 max-w-md text-base md:text-lg opacity-80">{s.body}</p>
              <Link href={s.href} className={`btn mt-8 ${s.theme === "dark" ? "btn-accent" : "btn-primary"}`}>{s.cta}</Link>
            </div>
            <div className="relative justify-self-center">
              <div className={`absolute inset-6 rounded-full blur-3xl ${s.theme === "dark" ? "bg-marigold/30" : "bg-white/50"}`} />
              <img src={s.image} alt="" className="relative w-[300px] md:w-[440px] rounded-[2rem] shadow-2xl rotate-2" />
            </div>
          </div>
        </div>
      ))}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
        {heroSlides.map((_, k) => (
          <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={`h-2 rounded-full transition-all ${k === i ? "w-8 bg-marigold" : "w-2 bg-current opacity-40"}`} />
        ))}
      </div>
    </section>
  );
}
