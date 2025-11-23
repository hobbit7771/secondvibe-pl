import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { requireAdminServiceClient } from "@/lib/admin/auth";
import { formatCurrency } from "@/lib/utils";

interface Props {
  params: { lang: AppLocale };
}

export default async function AdminDashboardPage({ params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);

  const { serviceClient } = await requireAdminServiceClient().catch(() => {
    notFound();
    return { serviceClient: null };
  });

  if (!serviceClient) {
    notFound();
  }

  const { data, error } = await serviceClient
    .from("orders")
    .select("total_pln, status")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(error.message);
  }

  const totalOrders = data?.length ?? 0;
  const pendingOrders = data?.filter((order) => order.status === "pending").length ?? 0;
  const revenue = data?.reduce((sum, order) => sum + (order.total_pln ?? 0), 0) ?? 0;

  return (
    <section className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase text-muted-foreground">Panel admina</p>
        <h1 className="text-3xl font-semibold">Przegląd</h1>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Zamówienia" value={totalOrders.toString()} />
        <StatCard label="Oczekujące" value={pendingOrders.toString()} />
        <StatCard label="Przychód (ostatnie 100)" value={formatCurrency(revenue, lang)} />
      </div>
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-2xl border bg-background p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </article>
  );
}
