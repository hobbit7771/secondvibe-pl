import Link from "next/link";
import { useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n";

const socials = [
  { href: "https://www.instagram.com/secondvibe", label: "Instagram" },
  { href: "https://www.facebook.com/secondvibe", label: "Facebook" },
];

export function Footer({ locale }: { locale: AppLocale }) {
  const t = useTranslations("footer");

  const primaryLinks = [
    { href: `/${locale}/o-nas`, label: t("aboutUs") },
    { href: `/${locale}/kontakt`, label: t("contact") },
    { href: `/${locale}/faq`, label: t("faq") },
  ];

  const legalLinks = [
    { href: `/${locale}/dostawa-i-zwroty`, label: t("shipping") },
    { href: `/${locale}/polityka-prywatnosci`, label: t("privacy") },
    { href: `/${locale}/regulamin`, label: t("terms") },
  ];

  return (
    <footer className="border-t bg-muted/30">
      <div className="container grid gap-10 py-12 md:grid-cols-[1.4fr,1fr,1fr]">
        <div className="space-y-4">
          <div>
            <p className="text-lg font-semibold">SecondVibe</p>
            <p className="mt-2 text-sm text-muted-foreground">{t("aboutUs")}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("followUs")}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
              {socials.map((social) => (
                <Link key={social.href} href={social.href} target="_blank" rel="noreferrer" className="hover:text-foreground">
                  {social.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("contact")}</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {primaryLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("terms")}</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("newsletter")}</p>
          <p className="mt-2 text-sm text-muted-foreground">{t("subscribeNewsletter")}</p>
          <form className="mt-4 space-y-3" noValidate>
            <label htmlFor="newsletter-email" className="sr-only">
              {t("newsletter")}
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="newsletter-email"
                type="email"
                inputMode="email"
                placeholder={t("enterEmail")}
                className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                {t("subscribe")}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">{t("copyright")}</div>
    </footer>
  );
}
