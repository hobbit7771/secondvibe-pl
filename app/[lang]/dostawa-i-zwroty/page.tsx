import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";

interface Props {
  params: { lang: AppLocale };
}

export default async function ShippingReturnsPage({ params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "staticPages.shipping" });

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase text-muted-foreground">{t("eyebrow")}</p>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        <article className="rounded-2xl border p-5">
          <h2 className="text-lg font-semibold">{t("delivery.title")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("delivery.body")}</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            <li>{t("delivery.points.inpost")}</li>
            <li>{t("delivery.points.courier")}</li>
            <li>{t("delivery.points.pickup")}</li>
          </ul>
        </article>
        <article className="rounded-2xl border p-5">
          <h2 className="text-lg font-semibold">{t("returns.title")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("returns.body")}</p>
          <ul className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            <li>{t("returns.steps.one")}</li>
            <li>{t("returns.steps.two")}</li>
            <li>{t("returns.steps.three")}</li>
          </ul>
        </article>
      </div>
    </section>
  );
}
