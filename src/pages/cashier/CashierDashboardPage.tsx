import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import "./cashier.css";

type SummaryMetric = {
  key: string;
  label: string;
  value: number | string;
  icon: string;
  accent: string;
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
        icon: "👥",
        accent: "#2563eb",
        description: "Active customers in the selected period"
      },
      {
        key: "orders",
        label: "Orders",
        value: summary.data.orders,
        icon: "🧾",
        accent: "#f59e0b",
        description: "Completed orders in the selected period"
      },
      {
        key: "laybys",
        label: "Laybys",
        value: summary.data.laybys,
        icon: "📦",
        accent: "#10b981",
        description: "Active and completed laybys"
      },
      {
        key: "payments",
        label: "Payments",
        value: summary.data.payments,
        icon: "💳",
        accent: "#8b5cf6",
        description: "Payments received in the selected period"
      },
      {
        key: "sales",
        label: "Sales",
        value: summary.data.sales,
        icon: "🛒",
        accent: "#ef4444",
        description: "Sales recorded in the selected period"
      }
    ];
  }, [summary]);

  return (
    <div className="cashier-dashboard">
      <div className="cashier-dashboard__header">
        <div>
          <p className="header-overline">Cashier workspace</p>
          <h3>Operational summary</h3>
        </div>
        <label className="range-select">
          <span>View</span>
          <select value={range} onChange={(event) => setRange(event.target.value as RangeOption)}>
            <option value="month">Month</option>
            <option value="week">Week</option>
            <option value="day">Day</option>
            <option value="year">Year</option>
          </select>
        </label>
      </div>

      {loading && <div className="dashboard-module"><p>Loading summary...</p></div>}
      {error && <div className="dashboard-module"><p className="form-message form-message--error">{error}</p></div>}

      {!loading && !error && summary?.success && (
        <div className="summary-grid">
          {metrics.map((metric) => (
            <article key={metric.key} className="summary-card">
              <div className="summary-card__icon" style={{ backgroundColor: `${metric.accent}18`, color: metric.accent }}>
                <span>{metric.icon}</span>
              </div>
              <div>
                <p className="summary-card__label">{metric.label}</p>
                <h2>{metric.value}</h2>
                <p className="summary-card__description">{metric.description}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && summary?.success && (
        <div className="summary-footer">
          <p>Showing {rangeLabels[range]} Summarization.</p>
        </div>
      )}
    </div>
  );
}
