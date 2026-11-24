"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/data/products";
import { Badges } from "./ProductCard";

const viewLabels = ["Full view", "Dial close-up"];

export function ProductGallery({ p }: { p: Product }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-24">
      <div className="relative overflow-hidden rounded-3xl bg-sand">
        <Badges p={p} />
        <Image
          key={p.images[active]}
          src={p.images[active]}
          alt={`${p.name}, ${viewLabels[active]?.toLowerCase() ?? `view ${active + 1}`}`}
          width={1000}
          height={1000}
          priority
          className="aspect-square w-full object-contain"
        />
      </div>
      {p.images.length > 1 && (
        <div className="flex gap-3" role="group" aria-label="Product images">
          {p.images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show ${viewLabels[i]?.toLowerCase() ?? `image ${i + 1}`}`}
              aria-pressed={active === i}
              className={`overflow-hidden rounded-xl bg-sand transition-shadow ${
                active === i ? "ring-2 ring-blue ring-offset-2" : "opacity-80 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" width={160} height={160} className="h-20 w-20 object-contain sm:h-24 sm:w-24" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
