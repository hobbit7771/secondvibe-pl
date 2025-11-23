import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { requireAdminServiceClient } from "@/lib/admin/auth";
import { ProductCreateSection } from "@/components/admin/product-create-section";

interface Props {
  params: { lang: AppLocale };
}

export default async function AdminNewProductPage({ params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  try {
    await requireAdminServiceClient();
  } catch (error) {
    notFound();
  }

  const t = await getTranslations({ locale: lang, namespace: "admin" });

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase text-muted-foreground">{t("products.title")}</p>
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold">{t("products.addNew")}</h1>
          <p className="text-sm text-muted-foreground">{t("products.createDescription", { defaultValue: "Uzupełnij wszystkie pola, aby dodać nowy produkt." })}</p>
        </div>
      </header>
      <ProductCreateSection
        successMessage={t("products.createSuccess", { defaultValue: "Produkt został zapisany." })}
        errorMessage={t("products.createError", { defaultValue: "Nie udało się zapisać produktu." })}
      />
    </section>
  );
}
