import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { AppLocale } from "@/i18n";

interface ProductCardProps {
  product: Product;
  locale: AppLocale;
}

export function ProductCard({ product, locale }: ProductCardProps) {
  const tProduct = useTranslations("product");
  const tCommon = useTranslations("common");
  const tConditions = useTranslations("conditions");
  const statusKey = product.status === "sold" ? "soldOut" : product.status === "reserved" ? "reserved" : null;
  const mainImage = product.main_image || product.images?.[0] || "/vercel.svg";
  const hasDiscount = product.original_price_pln && product.original_price_pln > product.price_pln;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition hover:shadow-md">
      <Link href={`/${locale}/produkt/${product.slug}`} className="flex h-full flex-col">
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted">
          <Image
            src={mainImage}
            alt={product.title}
            fill
            priority={false}
            sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          {statusKey && (
            <div className="absolute left-3 top-3">
              <Badge variant="warning">{tProduct(statusKey)}</Badge>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-4">
          <h3 className="line-clamp-2 text-base font-semibold text-foreground">{product.title}</h3>
          {product.brand && <p className="text-sm text-muted-foreground">{product.brand}</p>}
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {tCommon("condition")}: {tConditions(product.condition)}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <p className="text-lg font-semibold">{formatCurrency(product.price_pln ?? 0, locale)}</p>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                {formatCurrency(product.original_price_pln!, locale)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
