"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductGallery({ mainImage, images }: { mainImage: string; images: string[] }) {
  const gallery = [mainImage, ...images.filter(Boolean)];
  const [selected, setSelected] = useState(0);

  return (
    <div className="space-y-4">
      <div className="relative aspect-square overflow-hidden rounded-xl border">
        <Image
          src={gallery[selected]}
          alt="Product image"
          fill
          sizes="(min-width: 1024px) 40vw, 80vw"
          className="object-cover"
        />
      </div>
      <div className="grid grid-cols-4 gap-3">
        {gallery.map((image, index) => (
          <button key={image + index} type="button" className={cn("relative aspect-square overflow-hidden rounded-lg border", selected === index && "ring-2 ring-primary")}
            onClick={() => setSelected(index)}>
            <Image src={image} alt="Product thumbnail" fill sizes="25vw" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
