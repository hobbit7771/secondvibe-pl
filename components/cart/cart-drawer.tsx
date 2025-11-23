"use client";

import Link from "next/link";
import { ReactNode, useState } from "react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTrigger } from "@/components/ui/drawer";
import { useCartStore } from "@/lib/store/cart-store";
import { CartItem } from "@/components/cart/cart-item";
import { CartSummary } from "@/components/cart/cart-summary";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n";

interface CartDrawerProps {
  children: ReactNode;
  locale: AppLocale;
}

export function CartDrawer({ children, locale }: CartDrawerProps) {
  const [open, setOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const totalItems = useCartStore((state) => state.getTotalItems());
  const t = useTranslations("cart");

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent className="sm:max-w-lg">
        <DrawerHeader className="flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold">{t("title")}</p>
            <p className="text-sm text-muted-foreground">{t("itemsCount", { count: totalItems })}</p>
          </div>
        </DrawerHeader>

        <div className="flex h-full flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 pb-4 pt-2">
            {items.length === 0 && <p className="text-sm text-muted-foreground">{t("empty")}</p>}
            {items.map((item) => (
              <CartItem key={`${item.id}-${item.size ?? "default"}`} locale={locale} {...item} />
            ))}
          </div>

          {items.length > 0 ? (
            <div className="space-y-3 border-t px-6 py-6">
              <CartSummary locale={locale} />
              <Button asChild variant="outline" className="w-full" onClick={() => setOpen(false)}>
                <Link href={`/${locale}/koszyk`}>{t("viewCart")}</Link>
              </Button>
            </div>
          ) : (
            <div className="border-t px-6 py-6">
              <Button asChild variant="secondary" className="w-full" onClick={() => setOpen(false)}>
                <Link href={`/${locale}/sklep`}>{t("continueShopping")}</Link>
              </Button>
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
