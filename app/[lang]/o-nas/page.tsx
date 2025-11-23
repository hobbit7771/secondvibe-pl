import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";

interface Props {
  params: { lang: AppLocale };
}

export default async function AboutPage({ params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "staticPages.about" });

  return (
    <section className="space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-semibold uppercase text-muted-foreground">{t("eyebrow")}</p>
        <h1 className="text-4xl font-semibold">{t("title")}</h1>
        <p className="text-base text-muted-foreground">{t("intro")}</p>
      </header>
      <div className="grid gap-6 md:grid-cols-3">
        <article className="rounded-2xl border p-5">
          <h2 className="text-lg font-semibold">{t("missionTitle")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("missionBody")}</p>
        </article>
        <article className="rounded-2xl border p-5">
          <h2 className="text-lg font-semibold">{t("qualityTitle")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("qualityBody")}</p>
        </article>
        <article className="rounded-2xl border p-5">
          <h2 className="text-lg font-semibold">{t("sustainabilityTitle")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("sustainabilityBody")}</p>
        </article>
      </div>
    </section>
  );
}
