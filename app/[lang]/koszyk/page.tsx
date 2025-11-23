import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { CartView } from "@/components/cart/cart-view";

interface Props {
  params: { lang: AppLocale };
}

export default async function CartPage({ params }: Props) {
  const lang = params.lang;

  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "cart" });

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase text-muted-foreground">{t("title")}</p>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
      </header>
      <CartView locale={lang} />
    </section>
  );
}
