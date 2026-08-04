const variantByStatus: Record<string, string> = {
  completed: "success",
  paid: "success",
  active: "success",
  "in stock": "success",
  processing: "info",
  pending: "info",
  ready: "info",
  "partially paid": "warning",
  "low stock": "warning",
  low: "warning",
  partial: "warning",
  inactive: "danger",
  cancelled: "danger",
  expired: "danger",
  refunded: "danger",
  "out of stock": "danger",
  failed: "danger"
};

export default function ManagerStatusBadge({ status }: { status: string }) {
  const variant = variantByStatus[status.toLowerCase()] ?? "neutral";
  return <span className={`m-badge m-badge--${variant}`}>{status}</span>;
}
