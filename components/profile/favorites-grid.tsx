"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import type { AppLocale } from "@/i18n";
import type { Product } from "@/types";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";

interface FavoritesGridProps {
  products: Product[];
  locale: AppLocale;
  labels: {
    remove: string;
    removing: string;
    confirm: string;
  };
}

export function FavoritesGrid({ products, locale, labels }: FavoritesGridProps) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const handleRemove = async (productId: string) => {
    const confirmed = window.confirm(labels.confirm);
    if (!confirmed) {
      return;
    }

    setPendingId(productId);
    try {
      const response = await fetch("/api/favorites", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove favorite");
      }

      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Failed to remove favorite. Try again.");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <div key={product.id} className="relative">
          <ProductCard product={product} locale={locale} />
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="absolute right-3 top-3 h-9 w-9 rounded-full bg-background/90 text-foreground shadow"
            disabled={pendingId === product.id}
            onClick={() => handleRemove(product.id)}
            aria-label={labels.remove}
          >
            {pendingId === product.id ? (
              <span className="text-xs font-semibold">{labels.removing}</span>
            ) : (
              <X className="h-4 w-4" />
            )}
          </Button>
        </div>
      ))}
    </div>
  );
}
