"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTrigger } from "@/components/ui/drawer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { useCartStore } from "@/lib/store/cart-store";
import { cn } from "@/lib/utils";
import { CategoryDrawer } from "@/components/layout/category-drawer";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import type { AppLocale } from "@/i18n";

const navItems = [
  { href: "", key: "home" },
  { href: "sklep", key: "shop" },
  { href: "o-nas", key: "aboutUs" },
] as const;

type NavKey = (typeof navItems)[number]["key"];

export function Header({ locale }: { locale: AppLocale }) {
  const t = useTranslations("navigation");
  const pathname = usePathname();
  const totalItems = useCartStore((state) => state.getTotalItems());
  const [isMenuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="container flex items-center justify-between py-4">
        <Link href={`/${locale}`} className="text-xl font-semibold">
          SecondVibe
        </Link>
        <div className="hidden items-center gap-4 md:flex">
          <nav className="flex items-center gap-6">
            {navItems.map(({ href, key }) => {
              const fullPath = `/${locale}/${href}`.replace(/\/$/, "");
              const isActive = pathname === fullPath || (key === "shop" && pathname.includes("sklep"));
              return (
                <Link
                  key={key}
                  href={fullPath || `/${locale}`}
                  className={cn("text-sm font-medium text-muted-foreground hover:text-foreground", isActive && "text-foreground")}
                >
                  {t(key as NavKey)}
                </Link>
              );
            })}
          </nav>
          <CategoryDrawer locale={locale} />
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <LanguageSwitcher />
          </div>
          <CartDrawer locale={locale}>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span>{totalItems}</span>
            </Button>
          </CartDrawer>
          <Drawer open={isMenuOpen} onOpenChange={setMenuOpen}>
            <DrawerTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader className="text-lg font-semibold">SecondVibe</DrawerHeader>
              <div className="flex flex-col gap-4 px-6 py-4">
                {navItems.map(({ href, key }) => (
                  <Link key={key} href={`/${locale}/${href}`} className="text-base" onClick={() => setMenuOpen(false)}>
                    {t(key as NavKey)}
                  </Link>
                ))}
                <LanguageSwitcher className="w-full" />
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </header>
  );
}
