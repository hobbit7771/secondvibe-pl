import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductCard } from "@/components/products/product-card";
import { ProductFilters } from "@/components/products/product-filters";
import { createServerClientInstance } from "@/lib/supabase/server";
import { locales, type AppLocale } from "@/i18n";

interface Props {
  params: { lang: AppLocale };
  searchParams: Record<string, string | string[] | undefined>;
}

const getParam = (value: string | string[] | undefined) => {
  if (!value) return undefined;
  return Array.isArray(value) ? value[0] : value;
};

export default async function ShopPage({ params, searchParams }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) notFound();
  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "shop" });

  const gender = getParam(searchParams.gender);
  const category = getParam(searchParams.category);
  const condition = getParam(searchParams.condition);
  const size = getParam(searchParams.size);
  const searchTerm = getParam(searchParams.q)?.trim();

  const supabase = createServerClientInstance();
  let query = supabase.from("products").select("*").eq("status", "available");

  if (gender) query = query.eq("gender", gender);
  if (category) query = query.eq("category", category);
  if (condition) query = query.eq("condition", condition);
  if (size) query = query.eq("size", size);

  if (searchTerm) {
    const escapedTerm = searchTerm.replace(/'/g, "''");
    query = query.or(`title.ilike.%${escapedTerm}%,brand.ilike.%${escapedTerm}%`);
  }

  query = query.order("created_at", { ascending: false }).limit(36);

  const { data } = await query;
  const products = data ?? [];

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase text-muted-foreground">{t("title")}</p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span>{t("resultsCount", { count: products.length })}</span>
          {searchTerm && <span className="rounded-full border px-3 py-1">“{searchTerm}”</span>}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <ProductFilters locale={lang} />
        </aside>
        <section className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} locale={lang} />
            ))}
          </div>
          {products.length === 0 && (
            <p className="text-sm text-muted-foreground">{t("noResults")}</p>
          )}
        </section>
      </div>
    </section>
  );
}
