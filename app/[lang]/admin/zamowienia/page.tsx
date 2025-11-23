import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { requireAdminServiceClient } from "@/lib/admin/auth";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order } from "@/types";
import { DataTable } from "@/components/admin/data-table";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";

interface Props {
  params: { lang: AppLocale };
}

export default async function AdminOrdersPage({ params }: Props) {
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
    .select("id, order_number, email, total_pln, status, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message);
  }

  type OrderRow = Pick<Order, "id" | "order_number" | "email" | "total_pln" | "status" | "created_at">;
  const orders = (data ?? []) as OrderRow[];

  const columns: Parameters<typeof DataTable<OrderRow>>[0]["columns"] = [
    {
      key: "order_number",
      header: "Numer",
      render: (value, row) => (
        <Link href={`/${lang}/profil/zamowienia/${row.id}`} className="font-semibold text-primary">
          {value}
        </Link>
      ),
    },
    {
      key: "email",
      header: "Email",
    },
    {
      key: "total_pln",
      header: "Kwota",
      render: (value) => formatCurrency((value as number | null) ?? 0, lang),
    },
    {
      key: "status",
      header: "Status",
      render: (value) => <OrderStatusBadge status={(value as string | null) ?? "pending"} />,
    },
    {
      key: "created_at",
      header: "Data",
      render: (value) => {
        const date = value as string | null;
        return date ? formatDate(date, lang) : "—";
      },
    },
  ];

  return (
    <section className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase text-muted-foreground">Panel admina</p>
        <h1 className="text-3xl font-semibold">Zamówienia</h1>
      </header>
      <DataTable columns={columns} data={orders} />
    </section>
  );
}
