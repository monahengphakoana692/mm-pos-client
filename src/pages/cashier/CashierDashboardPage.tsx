import { useEffect, useMemo, useState } from "react";
import { Users, ShoppingCart, Package, Wallet, Receipt, type LucideIcon } from "lucide-react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import "../manager/css/ManagerShared.css";
import "../manager/css/ManagerDashboard.css";

type SummaryMetric = {
  key: string;
  label: string;
  value: number | string;
  icon: LucideIcon;
  accentClass: string;
  description: string;
};

type RangeOption = "month" | "week" | "day" | "year";

type SummaryResponse = {
  success: boolean;
  data?: {
    customers: number;
    orders: number;
    laybys: number;
    payments: number;
    sales: number;
    range: RangeOption;
  };
  message?: string;
};

const rangeLabels: Record<RangeOption, string> = {
  month: "This month",
  week: "This week",
  day: "Today",
  year: "This year"
};

export default function CashierDashboardPage() {
  const [range, setRange] = useState<RangeOption>("month");
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/admin/dashboard/cashier?range=${range}`);
        setSummary(response.data);
        setError(response.data?.message || "");
      } catch (err: any) {
        setError(err?.response?.data?.message || "Unable to load cashier summary.");
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [range]);

  const metrics = useMemo<SummaryMetric[]>(() => {
    if (!summary?.success || !summary.data) {
      return [];
    }

    return [
      {
        key: "customers",
        label: "Customers",
        value: summary.data.customers,
        icon: Users,
        accentClass: "m-stat-card--blue",
        description: "Active customers in the selected period"
      },
      {
        key: "orders",
        label: "Orders",
        value: summary.data.orders,
        icon: ShoppingCart,
        accentClass: "m-stat-card--amber",
        description: "Completed orders in the selected period"
      },
      {
        key: "laybys",
        label: "Laybys",
        value: summary.data.laybys,
        icon: Package,
        accentClass: "m-stat-card--emerald",
        description: "Active and completed laybys"
      },
      {
        key: "payments",
        label: "Payments",
        value: summary.data.payments,
        icon: Wallet,
        accentClass: "m-stat-card--violet",
        description: "Payments received in the selected period"
      },
      {
        key: "sales",
        label: "Sales",
        value: summary.data.sales,
        icon: Receipt,
        accentClass: "m-stat-card--red",
        description: "Sales recorded in the selected period"
      }
    ];
  }, [summary]);

  return (
    <>
      <ManagerPageHeader
        title="Operational Summary"
        subtitle="Real-time overview of register transactions, payments and daily metrics."
        actions={
          <label className="m-select" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            View
            <select
              value={range}
              onChange={(event) => setRange(event.target.value as RangeOption)}
              style={{ border: "none", background: "transparent", outline: "none", fontWeight: 600, color: "#0f172a", cursor: "pointer" }}
            >
              <option value="month">This month</option>
              <option value="week">This week</option>
              <option value="day">Today</option>
              <option value="year">This year</option>
            </select>
          </label>
        }
      />

      {loading && (
        <div className="m-loading">
          <span className="m-spinner" />
          <p>Loading summary...</p>
        </div>
      )}
      {error && (
        <div className="m-empty-state">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && summary?.success && (
        <>
          <div className="m-grid m-grid--stats">
            {metrics.map((metric) => (
              <article key={metric.key} className={`m-stat-card m-stat-card--accent ${metric.accentClass}`}>
                <div className="m-stat-top">
                  <span className="m-stat-label">{metric.label}</span>
                  <span className="m-stat-icon" style={{ backgroundColor: "#f1f5f9", color: "#334155" }}>
                    <metric.icon size={20} />
                  </span>
                </div>
                <div className="m-stat-value">{metric.value}</div>
                <p className="m-stat-note">{metric.description}</p>
              </article>
            ))}
          </div>

          <div className="m-card">
            <p className="m-note" style={{ margin: 0 }}>
              Showing {rangeLabels[range]} summarization.
            </p>
          </div>
        </>
      )}
    </>
  );
}