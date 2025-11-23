import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { OrderSummary } from "@/components/checkout/order-summary";

interface Props {
  params: { lang: AppLocale };
}

export default async function CheckoutPage({ params }: Props) {
  const lang = params.lang;

  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "checkout" });

  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase text-muted-foreground">{t("title")}</p>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
      </header>
      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <CheckoutForm locale={lang} />
        <OrderSummary locale={lang} />
      </div>
    </section>
  );
}
