import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { createServerClientInstance } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { OrderItem } from "@/types";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";

interface Props {
  params: { lang: AppLocale; id: string };
}

export default async function OrderDetailsPage({ params }: Props) {
  const { lang, id } = params;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang, namespace: "orders" });

  const supabase = createServerClientInstance();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: order } = await supabase
    .from("orders")
    .select(
      `*,
      order_items (
        id,
        quantity,
        price_pln,
        product_snapshot
      )`
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) {
    notFound();
  }

  const items = (order.order_items ?? []) as OrderItem[];
  const shippingAddress = (order.shipping_address as Record<string, string>) ?? {};
  const statusLabel = t(`statuses.${order.status}`, { defaultValue: order.status });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{t("orderNumber")}</p>
          <h1 className="text-3xl font-semibold">{order.order_number}</h1>
          <p className="text-sm text-muted-foreground">{formatDate(order.created_at ?? new Date().toISOString(), lang)}</p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} label={statusLabel} />
          <Button asChild variant="outline">
            <Link href={`/${lang}/profil/zamowienia`}>{t("backToList", { defaultValue: "Wróć" })}</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 rounded-xl border p-4 text-sm md:grid-cols-3">
        <InfoRow label={t("total")} value={formatCurrency(order.total_pln, lang)} emphasized />
        <InfoRow label={t("paymentMethod", { defaultValue: "Płatność" })} value={order.payment_method ?? "—"} />
        <InfoRow label={t("shippingMethod", { defaultValue: "Dostawa" })} value={order.shipping_method ?? "—"} />
      </div>

      <section className="space-y-4 rounded-xl border p-4">
        <p className="text-sm font-semibold uppercase text-muted-foreground">{t("orderItems")}</p>
        <div className="space-y-3">
          {items.map((item) => (
            <OrderItemRow key={item.id} item={item} locale={lang} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border p-4 text-sm md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase text-muted-foreground">{t("shippingInfo")}</p>
          <p className="font-medium">{shippingAddress.name ?? "—"}</p>
          <p>{shippingAddress.street ?? "—"}</p>
          <p>
            {(shippingAddress.postal_code ?? "").trim()} {(shippingAddress.city ?? "").trim()}
          </p>
          <p>{shippingAddress.country ?? ""}</p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase text-muted-foreground">{t("contact", { defaultValue: "Kontakt" })}</p>
          <p>{order.email ?? shippingAddress.email ?? "—"}</p>
          <p>{order.phone ?? shippingAddress.phone ?? "—"}</p>
        </div>
      </section>
    </div>
  );
}

function InfoRow({ label, value, emphasized }: { label: string; value: string; emphasized?: boolean }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className={emphasized ? "text-lg font-semibold" : "font-medium"}>{value}</p>
    </div>
  );
}

function OrderItemRow({ item, locale }: { item: OrderItem; locale: AppLocale }) {
  const snapshot = (item.product_snapshot as Record<string, unknown>) ?? {};
  const title = (snapshot.title as string) ?? "Product";
  const image = (snapshot.main_image as string) || ((snapshot.images as string[] | undefined)?.[0] ?? "/vercel.svg");
  const size = snapshot.size as string | undefined;
  const lineTotal = formatCurrency(item.price_pln * item.quantity, locale);

  return (
    <div className="flex items-center gap-4 rounded-lg border p-3">
      <div className="relative h-20 w-20 overflow-hidden rounded-lg bg-muted">
        <Image src={image} alt={title} fill className="object-cover" sizes="80px" />
      </div>
      <div className="flex flex-1 items-center justify-between gap-4 text-sm">
        <div>
          <p className="font-medium">{title}</p>
          <p className="text-xs text-muted-foreground">
            × {item.quantity}
            {size ? ` · ${size}` : ""}
          </p>
        </div>
        <p className="font-semibold">{lineTotal}</p>
      </div>
    </div>
  );
}
