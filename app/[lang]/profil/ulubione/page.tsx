import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { createServerClientInstance } from "@/lib/supabase/server";
import { ProductCard } from "@/components/products/product-card";
import { FavoriteRemoveButton } from "@/components/profile/favorite-remove-button";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types";

interface Props {
  params: { lang: AppLocale };
}

export default async function FavoritesPage({ params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "favorites" });
  const navT = await getTranslations({ locale: lang, namespace: "navigation" });

  const supabase = createServerClientInstance();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="rounded-xl border p-6 text-center">
        <p className="text-sm text-muted-foreground">{t("signInPrompt", { defaultValue: "Zaloguj się, aby zapisać produkty." })}</p>
        <Link href={`/${lang}/login`} className="mt-4 inline-flex">
          <Button>{navT("login")}</Button>
        </Link>
      </div>
    );
  }

  type FavoriteWithProduct = { id: string; product: Product | null };

  const { data } = await supabase
    .from("favorites")
    .select(
      `id,
       product:products(*)`
    )
    .eq("user_id", user.id);

  const products = (data as FavoriteWithProduct[] | null)?.map((favorite) => favorite.product).filter(Boolean) as Product[];

  if (!products?.length) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="rounded-xl border p-6 text-sm text-muted-foreground">{t("empty")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("helper", { defaultValue: "Twoja lista zapisanych produktów." })}</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <div key={product.id} className="relative">
            <ProductCard product={product} locale={lang} />
            <div className="absolute right-3 top-3">
              <FavoriteRemoveButton
                productId={product.id}
                labels={{
                  remove: t("remove", { defaultValue: "Usuń" }),
                  removing: t("removing", { defaultValue: "…" }),
                  confirm: t("removeConfirm"),
                  error: t("error", { defaultValue: "Nie udało się usunąć." }),
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
