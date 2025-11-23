import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/store/cart-store";
import { formatCurrency } from "@/lib/utils";
import type { AppLocale } from "@/i18n";

export function CartSummary({ locale }: { locale: AppLocale }) {
  const t = useTranslations("cart");
  const total = useCartStore((state) => state.getTotalPrice());
  const items = useCartStore((state) => state.getTotalItems());

  return (
    <div className="space-y-4 border-t pt-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{t("itemsCount", { count: items })}</span>
        <span className="text-lg font-semibold">{formatCurrency(total, locale)}</span>
      </div>
      <Link href={`/${locale}/kasa`}>
        <Button className="w-full">{t("checkout")}</Button>
      </Link>
    </div>
  );
}
