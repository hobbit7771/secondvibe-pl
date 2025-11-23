"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { AppLocale } from "@/i18n";

interface NavItem {
  href: string;
  label: string;
}

export function ProfileNav({ items, locale }: { items: NavItem[]; locale: AppLocale }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-2 text-sm">
      {items.map((item) => {
        const target = `/${locale}/profil${item.href ? `/${item.href}` : ""}`;
        const isActive = pathname === target;

        return (
          <Link
            key={item.href || "/"}
            href={target}
            className={cn(
              "rounded-lg px-3 py-2 font-medium text-muted-foreground transition hover:text-foreground",
              isActive && "bg-muted text-foreground"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
