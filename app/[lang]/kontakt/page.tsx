import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";

interface Props {
  params: { lang: AppLocale };
}

export default async function ContactPage({ params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "staticPages.contact" });

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase text-muted-foreground">{t("eyebrow")}</p>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </header>
      <div className="grid gap-6 md:grid-cols-3">
        <article className="rounded-2xl border p-5">
          <p className="text-xs uppercase text-muted-foreground">{t("sections.support.title")}</p>
          <h2 className="mt-1 text-lg font-semibold">{t("sections.support.subtitle")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("sections.support.body")}</p>
          <p className="mt-3 text-sm font-semibold">hello@secondvibe.pl</p>
        </article>
        <article className="rounded-2xl border p-5">
          <p className="text-xs uppercase text-muted-foreground">{t("sections.phone.title")}</p>
          <h2 className="mt-1 text-lg font-semibold">{t("sections.phone.subtitle")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("sections.phone.body")}</p>
          <p className="mt-3 text-sm font-semibold">+48 500 600 700</p>
        </article>
        <article className="rounded-2xl border p-5">
          <p className="text-xs uppercase text-muted-foreground">{t("sections.address.title")}</p>
          <h2 className="mt-1 text-lg font-semibold">{t("sections.address.subtitle")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("sections.address.body")}</p>
        </article>
      </div>
    </section>
  );
}
