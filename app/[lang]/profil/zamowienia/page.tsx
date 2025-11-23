import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { createServerClientInstance } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order } from "@/types";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";

interface Props {
  params: { lang: AppLocale };
}

export default async function OrdersPage({ params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "orders" });
  const navT = await getTranslations({ locale: lang, namespace: "navigation" });

  const supabase = createServerClientInstance();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="rounded-xl border p-6 text-center">
        <p className="text-sm text-muted-foreground">{t("signInPrompt", { defaultValue: "Zaloguj się, aby sprawdzić historię zamówień." })}</p>
        <Link href={`/${lang}/login`} className="mt-4 inline-flex">
          <Button>{navT("login")}</Button>
        </Link>
      </div>
    );
  }

  const { data: orders } = await supabase
    .from("orders")
    .select("id, order_number, total_pln, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!orders?.length) {
    return (
      <div className="space-y-4">
        <OrdersHeader title={t("title")} subtitle={t("empty", { defaultValue: "Nie masz jeszcze żadnych zamówień" })} />
        <p className="rounded-xl border p-6 text-sm text-muted-foreground">{t("empty")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OrdersHeader title={t("title")} subtitle={t("historySubtitle", { defaultValue: "Podsumowanie zakupów i aktualne statusy." })} />
      <div className="space-y-4">
        {orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            locale={lang}
            statusLabel={t("statuses." + order.status, { defaultValue: order.status })}
            detailsLabel={t("viewDetails")}
          />
        ))}
      </div>
    </div>
  );
}

function OrdersHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function OrderCard({ order, locale, statusLabel, detailsLabel }: {
  order: Pick<Order, "id" | "order_number" | "total_pln" | "status" | "created_at">;
  locale: AppLocale;
  statusLabel: string;
  detailsLabel: string;
}) {
  const amount = formatCurrency(order.total_pln, locale);
  const date = formatDate(order.created_at ?? new Date().toISOString(), locale);
  return (
    <article className="flex flex-col gap-4 rounded-xl border p-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-semibold">{order.order_number}</p>
        <p className="text-xs text-muted-foreground">{date}</p>
        <div className="mt-2 text-xs uppercase text-muted-foreground">
          <OrderStatusBadge status={order.status} label={statusLabel} />
        </div>
      </div>
      <div className="flex flex-col items-start gap-2 text-sm md:flex-row md:items-center md:gap-6">
        <p className="font-semibold">{amount}</p>
        <Button asChild variant="outline" size="sm">
          <Link href={`/${locale}/profil/zamowienia/${order.id}`}>{detailsLabel}</Link>
        </Button>
      </div>
    </article>
  );
}
