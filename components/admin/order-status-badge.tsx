import { Badge } from "@/components/ui/badge";

const colorMap: Record<string, "success" | "warning" | "default"> = {
  pending: "warning",
  confirmed: "success",
  processing: "success",
  shipped: "success",
  delivered: "success",
  cancelled: "default",
  refunded: "default",
};

interface OrderStatusBadgeProps {
  status: string;
  label?: string;
}

export function OrderStatusBadge({ status, label }: OrderStatusBadgeProps) {
  return <Badge variant={colorMap[status] ?? "default"}>{label ?? status}</Badge>;
}
