import { ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { CartProvider } from "@/components/providers/cart-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { locales, type AppLocale } from "@/i18n";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { lang: AppLocale };
}) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }
  setRequestLocale(lang);

  const messages = (await import(`@/messages/${lang}.json`).catch(() => null))?.default;
  if (!messages) {
    notFound();
  }

  return (
    <NextIntlClientProvider locale={lang} messages={messages} timeZone="Europe/Warsaw">
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <div className="flex min-h-screen flex-col bg-background">
              <Header locale={lang} />
              <main className="flex-1 bg-background">
                <div className="container py-8">{children}</div>
              </main>
              <Footer locale={lang} />
            </div>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
