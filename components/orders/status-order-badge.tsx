import { CheckCircle2, Clock, XCircle, Truck } from "lucide-react";
import type { OrderStatus } from "@/types/order-enum-schema";

const statusBadgeClass: Record<OrderStatus, string> = {
  pending: "bg-yellow-50 text-yellow-800 border-yellow-200",
  shipped: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

const statusIcon = {
  pending: Clock,
  shipped: Truck,
  completed: CheckCircle2,
  cancelled: XCircle,
};

const OrderStatusBadge = ({ status }: { status: OrderStatus }) => {
  const Icon = statusIcon[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium capitalize ${statusBadgeClass[status]}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {status}
    </span>
  );
};

export default OrderStatusBadge;