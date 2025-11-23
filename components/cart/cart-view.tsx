"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CartItem } from "@/components/cart/cart-item";
import { CartSummary } from "@/components/cart/cart-summary";
import { useCartStore } from "@/lib/store/cart-store";
import type { AppLocale } from "@/i18n";

export function CartView({ locale }: { locale: AppLocale }) {
  const items = useCartStore((state) => state.items);
  const t = useTranslations("cart");

  if (items.length === 0) {
    return (
      <section className="rounded-xl border p-6 text-center">
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
        <Link href={`/${locale}/sklep`} className="mt-4 inline-flex">
          <Button variant="outline">{t("continueShopping")}</Button>
        </Link>
      </section>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
      <section className="space-y-4">
        {items.map((item) => (
          <div key={`${item.id}-${item.size ?? "default"}`} className="rounded-xl border p-4">
            <CartItem locale={locale} {...item} />
          </div>
        ))}
        <Link href={`/${locale}/sklep`} className="inline-flex">
          <Button variant="ghost">{t("continueShopping")}</Button>
        </Link>
      </section>
      <aside className="rounded-xl border p-4">
        <CartSummary locale={locale} />
      </aside>
    </div>
  );
}
