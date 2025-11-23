"use client";

import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/store/cart-store";
import { formatCurrency } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n";

interface CartItemProps {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
  size?: string;
  locale: AppLocale;
}

export function CartItem({ id, title, price, quantity, image, size, locale }: CartItemProps) {
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const t = useTranslations("cart");

  const changeQuantity = (nextQuantity: number) => {
    if (nextQuantity < 1) return;
    updateQuantity(id, nextQuantity);
  };

  return (
    <div className="flex gap-3">
      <div className="relative h-24 w-24 overflow-hidden rounded-lg border">
        <Image src={image} alt={title} fill sizes="96px" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col justify-between text-sm">
        <div>
          <p className="font-semibold leading-tight">{title}</p>
          {size && <p className="text-xs text-muted-foreground">{size}</p>}
          <p className="text-xs text-muted-foreground">
            {formatCurrency(price, locale)} · {t("quantity")}: {quantity}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeQuantity(quantity - 1)} aria-label={t("quantity")}
              disabled={quantity <= 1}>
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-6 text-center font-medium">{quantity}</span>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeQuantity(quantity + 1)} aria-label={t("quantity")}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm font-semibold">{formatCurrency(price * quantity, locale)}</p>
            <Button variant="ghost" size="icon" onClick={() => removeItem(id)} aria-label={t("remove")}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
