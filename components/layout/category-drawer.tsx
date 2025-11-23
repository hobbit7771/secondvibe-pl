"use client";

import Link from "next/link";
import { useState } from "react";
import { ListFilter } from "lucide-react";
import { useTranslations } from "next-intl";
import { Drawer, DrawerContent, DrawerHeader, DrawerTrigger } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/constants";
import type { AppLocale } from "@/i18n";
import { cn } from "@/lib/utils";

type CategoryDrawerProps = {
  locale: AppLocale;
  triggerClassName?: string;
};

export function CategoryDrawer({ locale, triggerClassName }: CategoryDrawerProps) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("layout.categoryDrawer");

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline" size="sm" className={cn("gap-2", triggerClassName)} aria-label={t("cta")}>
          <ListFilter className="h-4 w-4" />
          <span className="text-sm">{t("cta")}</span>
        </Button>
      </DrawerTrigger>
      <DrawerContent className="max-w-xl">
        <DrawerHeader className="space-y-1">
          <p className="text-base font-semibold">{t("title")}</p>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
        </DrawerHeader>
        <div className="flex flex-col gap-6 overflow-y-auto px-6 pb-10 pt-4">
          {Object.values(CATEGORIES).map((category) => {
            const translatedCategory = category.translations[locale] ?? category.translations.pl;
            return (
              <div key={category.slug}>
                <div className="flex items-center justify-between">
                  <Link
                    href={`/${locale}/sklep?gender=${category.slug}`}
                    className="text-sm font-semibold hover:text-foreground"
                    onClick={() => setOpen(false)}
                  >
                    {translatedCategory}
                  </Link>
                  <span className="text-xs text-muted-foreground">{category.subcategories.length}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {category.subcategories.map((sub) => (
                    <Link
                      key={sub.slug}
                      href={`/${locale}/sklep?gender=${category.slug}&category=${sub.slug}`}
                      className="rounded-full border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
                      onClick={() => setOpen(false)}
                    >
                      {sub.translations[locale as keyof typeof sub.translations] ?? sub.translations.pl}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
