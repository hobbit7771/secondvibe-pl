import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";

interface Props {
  params: { lang: AppLocale };
}

const items = ["q1", "q2", "q3", "q4"] as const;

export default async function FaqPage({ params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "staticPages.faq" });

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase text-muted-foreground">{t("eyebrow")}</p>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </header>
      <div className="space-y-4">
        {items.map((item) => (
          <article key={item} className="rounded-2xl border p-4">
            <h2 className="text-base font-semibold">{t(`questions.${item}.question` as const)}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t(`questions.${item}.answer` as const)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
