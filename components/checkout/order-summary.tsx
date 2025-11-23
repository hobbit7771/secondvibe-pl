"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useCartStore } from "@/lib/store/cart-store";
import { formatCurrency } from "@/lib/utils";
import type { AppLocale } from "@/i18n";

export function OrderSummary({ locale }: { locale: AppLocale }) {
  const items = useCartStore((state) => state.items);
  const checkoutT = useTranslations("checkout");
  const cartT = useTranslations("cart");

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);

  if (items.length === 0) {
    return (
      <aside className="rounded-xl border p-4 text-sm text-muted-foreground">
        {checkoutT("steps.confirmation")}
      </aside>
    );
  }

  return (
    <aside className="space-y-4 rounded-xl border p-4">
      <div>
        <p className="text-sm font-semibold uppercase text-muted-foreground">{checkoutT("orderSummary")}</p>
      </div>
      <div className="space-y-3 text-sm">
        {items.map((item) => (
          <div key={`${item.id}-${item.size ?? "default"}`} className="flex items-center justify-between">
            <div>
              <p className="font-medium">{item.title}</p>
              <p className="text-xs text-muted-foreground">× {item.quantity}</p>
            </div>
            <p className="font-semibold">{formatCurrency(item.price * item.quantity, locale)}</p>
          </div>
        ))}
      </div>
      <div className="space-y-2 border-t pt-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">{cartT("subtotal")}</span>
          <span className="font-semibold">{formatCurrency(subtotal, locale)}</span>
        </div>
        <div className="flex items-center justify-between text-muted-foreground">
          <span>{checkoutT("shippingMethod.title")}</span>
          <span>{checkoutT("shippingMethod.selectMethod")}</span>
        </div>
      </div>
    </aside>
  );
}
