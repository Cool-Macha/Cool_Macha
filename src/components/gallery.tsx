"use client";
import { useState } from "react";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="flex flex-col-reverse md:flex-row gap-3">
      <div className="flex md:flex-col gap-3">
        {images.map((src, k) => (
          <button key={src} onClick={() => setI(k)} className={`w-20 aspect-[4/5] rounded-xl overflow-hidden border-2 ${k === i ? "border-ink" : "border-transparent"}`}>
            <img src={src} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>
      <div className="flex-1 aspect-[4/5] rounded-2xl overflow-hidden bg-sand">
        <img src={images[i]} alt={name} className="size-full object-cover" />
      </div>
    </div>
  );
}
