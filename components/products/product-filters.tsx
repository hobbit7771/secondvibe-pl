"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CATEGORIES, CONDITIONS, SIZES } from "@/lib/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AppLocale } from "@/i18n";

interface ProductFiltersProps {
  locale: AppLocale;
}

export function ProductFilters({ locale }: ProductFiltersProps) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const tShop = useTranslations("shop");
  const tConditions = useTranslations("conditions");
  const tCommon = useTranslations("common");
  const [searchValue, setSearchValue] = useState(params.get("q") ?? "");

  const selectedGender = params.get("gender") ?? "";
  const selectedCategory = params.get("category") ?? "";
  const selectedCondition = params.get("condition") ?? "";
  const selectedSize = params.get("size") ?? "";

  useEffect(() => {
    setSearchValue(params.get("q") ?? "");
  }, [params]);

  const subcategories = useMemo(() => {
    if (!selectedGender || !CATEGORIES[selectedGender as keyof typeof CATEGORIES]) return [];
    return CATEGORIES[selectedGender as keyof typeof CATEGORIES].subcategories;
  }, [selectedGender]);

  const sizeOptions = useMemo(() => {
    if (!selectedGender || !SIZES[selectedGender as keyof typeof SIZES]) return [];
    return SIZES[selectedGender as keyof typeof SIZES].clothing;
  }, [selectedGender]);

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const search = new URLSearchParams(params.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (!value) {
          search.delete(key);
        } else {
          search.set(key, value);
        }
      });
      const query = search.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [params, pathname, router]
  );

  const resetFilters = () => {
    updateParams({ gender: undefined, category: undefined, condition: undefined, size: undefined, q: undefined });
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateParams({ q: searchValue.trim() || undefined });
  };

  return (
    <section className="space-y-5 rounded-lg border bg-card p-4 sm:p-6">
      <form onSubmit={submitSearch} className="space-y-2">
        <p className="text-sm font-medium">{tCommon("search")}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder={tCommon("search")}
            className="flex-1"
          />
          <Button type="submit" className="sm:min-w-[120px]">
            {tCommon("filter")}
          </Button>
        </div>
      </form>

      <div className="space-y-4">
        <div>
          <p className="text-sm font-medium">{tShop("filters.gender")}</p>
          <Select value={selectedGender} onValueChange={(value) => updateParams({ gender: value, category: undefined, size: undefined })}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder={tShop("filters.gender")} />
            </SelectTrigger>
            <SelectContent>
              {Object.values(CATEGORIES).map((category) => (
                <SelectItem key={category.slug} value={category.slug}>
                  {category.translations[locale as keyof typeof category.translations] ?? category.translations.pl}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <p className="text-sm font-medium">{tShop("filters.category")}</p>
          <Select value={selectedCategory} onValueChange={(value) => updateParams({ category: value })} disabled={subcategories.length === 0}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder={tShop("filters.category")} />
            </SelectTrigger>
            <SelectContent>
              {subcategories.map((sub) => (
                <SelectItem key={sub.slug} value={sub.slug}>
                  {sub.translations[locale as keyof typeof sub.translations] ?? sub.translations.pl}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <p className="text-sm font-medium">{tShop("filters.size")}</p>
          <Select value={selectedSize} onValueChange={(value) => updateParams({ size: value })} disabled={sizeOptions.length === 0}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder={tShop("filters.size")} />
            </SelectTrigger>
            <SelectContent>
              {sizeOptions.map((size) => (
                <SelectItem key={size} value={size}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <p className="text-sm font-medium">{tShop("filters.condition")}</p>
          <Select value={selectedCondition} onValueChange={(value) => updateParams({ condition: value })}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder={tShop("filters.condition")} />
            </SelectTrigger>
            <SelectContent>
              {CONDITIONS.map((condition) => (
                <SelectItem key={condition} value={condition}>
                  {tConditions(condition)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button variant="ghost" className="w-full" onClick={resetFilters} type="button">
        {tShop("filters.clearAll")}
      </Button>
    </section>
  );
}
