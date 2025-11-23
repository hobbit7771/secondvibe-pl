import { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { ProfileNav } from "@/components/profile/profile-nav";

interface Props {
  children: ReactNode;
  params: { lang: AppLocale };
}

export default async function ProfileLayout({ children, params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "profile" });

  const navItems = [
    { href: "", label: t("tabs.overview") },
    { href: "zamowienia", label: t("tabs.orders") },
    { href: "ulubione", label: t("tabs.favorites") },
  ];

  return (
    <section className="space-y-6">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-xl border p-4">
          <p className="text-sm font-semibold uppercase text-muted-foreground">{t("title")}</p>
          <ProfileNav items={navItems} locale={lang} />
        </aside>
        <div>{children}</div>
      </div>
    </section>
  );
}
