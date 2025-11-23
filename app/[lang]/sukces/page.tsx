import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { Button } from "@/components/ui/button";

interface Props {
  params: { lang: AppLocale };
  searchParams: { order?: string };
}

export default async function OrderSuccessPage({ params, searchParams }: Props) {
  const lang = params.lang;

  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "orderSuccess" });
  const orderNumber = typeof searchParams.order === "string" ? searchParams.order : undefined;

  return (
    <section className="space-y-6 text-center">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase text-muted-foreground">{t("title")}</p>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
      </div>
      {orderNumber && (
        <p className="text-lg">
          {t("orderNumber")}: <span className="font-semibold">{orderNumber}</span>
        </p>
      )}
      <p className="text-sm text-muted-foreground">{t("confirmationSent")}</p>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link href={`/${lang}/sklep`}>
          <Button variant="secondary">{t("continueShopping")}</Button>
        </Link>
        <Link href={`/${lang}/profil/zamowienia`}>
          <Button>{t("goToOrders")}</Button>
        </Link>
      </div>
    </section>
  );
}
