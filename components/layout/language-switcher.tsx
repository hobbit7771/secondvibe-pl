"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { locales, type AppLocale } from "@/i18n";

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale() as AppLocale;
  const tNavigation = useTranslations("navigation");
  const tLanguages = useTranslations("languages");
  const [isPending, startTransition] = useTransition();

  const navigateToLocale = (nextLocale: AppLocale) => {
    if (!pathname || nextLocale === locale) return;

    const segments = pathname.split("/").filter(Boolean);
    if (segments.length === 0) {
      segments.push(nextLocale);
    } else {
      segments[0] = nextLocale;
    }

    const nextPath = `/${segments.join("/")}`;
    const query = searchParams.toString();

    startTransition(() => {
      router.push(query ? `${nextPath}?${query}` : nextPath);
    });
  };

  const optionLabel = (value: AppLocale) => `${value.toUpperCase()} · ${tLanguages(value)}`;

  return (
    <div className={cn("min-w-[150px]", className)}>
      <Select value={locale} onValueChange={(value) => navigateToLocale(value as AppLocale)}>
        <SelectTrigger aria-label={tNavigation("language")} className="gap-2">
          <SelectValue placeholder={optionLabel(locale)} />
          {isPending && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-hidden="true" />}
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          {locales.map((availableLocale) => (
            <SelectItem key={availableLocale} value={availableLocale}>
              {optionLabel(availableLocale)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
