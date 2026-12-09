import { CheckCircle2, Clock } from "lucide-react";

type PaymentStatus = "pending" | "paid";

const statusBadgeClass: Record<PaymentStatus, string> = {
  pending: "bg-yellow-50 text-yellow-800 border-yellow-200",
  paid: "bg-green-50 text-green-700 border-green-200",
};

const statusIcon = {
  pending: Clock,
  paid: CheckCircle2,
};

const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => {
  const Icon = statusIcon[status];

  return (
    <span
      className={`px-4 py-1 rounded-full text-sm font-medium border inline-flex items-center gap-2 ${statusBadgeClass[status]}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {status}
    </span>
  );
};

export default PaymentStatusBadge;