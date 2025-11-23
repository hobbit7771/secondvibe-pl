"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/store/cart-store";
import { Product } from "@/types";
import { useTranslations } from "next-intl";

export function AddToCartButton({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const [loading, setLoading] = useState(false);
  const t = useTranslations("common");

  const handleClick = () => {
    setLoading(true);
    addItem({ id: product.id, title: product.title, price: product.price_pln, image: product.main_image });
    setTimeout(() => setLoading(false), 400);
  };

  return (
    <Button className="w-full" size="lg" onClick={handleClick} disabled={loading || product.status !== "available"}>
      {loading ? "..." : t("addToCart")}
    </Button>
  );
}
