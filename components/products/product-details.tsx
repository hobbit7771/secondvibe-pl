import { useTranslations } from "next-intl";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { AddToCartButton } from "@/components/products/add-to-cart-button";
import type { AppLocale } from "@/i18n";

interface Props {
  product: Product;
  locale: AppLocale;
}

export function ProductDetails({ product, locale }: Props) {
  const t = useTranslations("product");

  return (
    <section className="space-y-6 rounded-xl border p-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">{product.title}</h1>
        {product.brand && <p className="text-muted-foreground">{product.brand}</p>}
        <p className="text-2xl font-bold">{formatCurrency(product.price_pln, locale)}</p>
      </header>
      <div>
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">{t("details")}</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{product.description}</p>
      </div>
      {product.measurements && (
        <div>
          <h3 className="text-sm font-semibold uppercase text-muted-foreground">{t("measurements")}</h3>
          <dl className="mt-2 grid grid-cols-2 gap-3 text-sm">
            {Object.entries(product.measurements).map(([key, value]) => (
              <div key={key} className="flex justify-between rounded-lg bg-muted/40 px-3 py-2">
                <dt className="capitalize text-muted-foreground">{key}</dt>
                <dd>{value} cm</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <AddToCartButton product={product} />
    </section>
  );
}
