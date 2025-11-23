import { ReactNode } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { requireAdminServiceClient } from "@/lib/admin/auth";

interface Props {
  children: ReactNode;
  params: { lang: AppLocale };
}

export default async function AdminLayout({ children, params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  try {
    await requireAdminServiceClient();
  } catch {
    notFound();
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar locale={lang} />
      <main className="flex-1 bg-muted/20 p-6 lg:p-10">
        <div className="mx-auto max-w-6xl space-y-6">{children}</div>
      </main>
    </div>
  );
}
