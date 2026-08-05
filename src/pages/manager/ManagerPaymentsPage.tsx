import { useEffect, useMemo, useState } from "react";
import { Wallet } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import { paymentMethods, paymentTypes, formatCurrency, formatDate } from "./mockData";
import { getPayments } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerPayments.css";

export default function ManagerPaymentsPage() {
  const [paymentsData, setPaymentsData] = useState<Array<{
    id: string;
    reference: string;
    customer: string;
    amount: number;
    method: string;
    type: string;
    receivedBy: string;
    date: string;
    status: string;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [cashierFilter, setCashierFilter] = useState("all");

  useEffect(() => {
    getPayments()
      .then(setPaymentsData)
      .catch(() => setLoadError("Unable to load payments. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const cashiers = useMemo(
    () => Array.from(new Set(paymentsData.map((p) => p.receivedBy))).sort(),
    [paymentsData]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const today = new Date();
    const monthPrefix = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
    const todayStr = `${monthPrefix}-${String(today.getDate()).padStart(2, "0")}`;
    return paymentsData.filter((payment) => {
      if (query && !`${payment.id} ${payment.reference} ${payment.customer}`.toLowerCase().includes(query)) return false;
      if (dateFilter === "today" && payment.date !== todayStr) return false;
      if (dateFilter === "month" && !payment.date.startsWith(monthPrefix)) return false;
      if (methodFilter !== "all" && payment.method !== methodFilter) return false;
      if (typeFilter !== "all" && payment.type !== typeFilter) return false;
      if (cashierFilter !== "all" && payment.receivedBy !== cashierFilter) return false;
      return true;
    });
  }, [search, dateFilter, methodFilter, typeFilter, cashierFilter, paymentsData]);

  const total = filtered.reduce((sum, payment) => sum + payment.amount, 0);

  const resetFilters = () => {
    setSearch("");
    setDateFilter("all");
    setMethodFilter("all");
    setTypeFilter("all");
    setCashierFilter("all");
  };

  return (
    <>
      <ManagerPageHeader
        title="Payments"
        subtitle="Review all payments received from sales, laybys and customer balances."
      />

      <div className="payments-summary">
        <div className="payments-summary-card">
          <span className="m-stat-icon" style={{ backgroundColor: "#eff6ff", color: "#2563eb" }}>
            <Wallet size={20} />
          </span>
          <div>
            <span className="m-stat-label">Payments Shown</span>
            <div className="m-stat-value">{filtered.length}</div>
          </div>
        </div>
        <div className="payments-summary-card">
          <span className="m-stat-icon" style={{ backgroundColor: "#ecfdf5", color: "#10b981" }}>
            <Wallet size={20} />
          </span>
          <div>
            <span className="m-stat-label">Total Value</span>
            <div className="m-stat-value">{formatCurrency(total)}</div>
          </div>
        </div>
      </div>

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by payment ID, reference or customer..."
        onReset={resetFilters}
      >
        <select className="m-select" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}>
          <option value="all">All dates</option>
          <option value="today">Today</option>
          <option value="month">This month</option>
        </select>
        <select className="m-select" value={methodFilter} onChange={(event) => setMethodFilter(event.target.value)}>
          <option value="all">All methods</option>
          {paymentMethods.map((method) => (
            <option key={method} value={method}>{method}</option>
          ))}
        </select>
        <select className="m-select" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
          <option value="all">All types</option>
          {paymentTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        <select className="m-select" value={cashierFilter} onChange={(event) => setCashierFilter(event.target.value)}>
          <option value="all">All cashiers</option>
          {cashiers.map((cashier) => (
            <option key={cashier} value={cashier}>{cashier}</option>
          ))}
        </select>
      </ManagerFilterBar>

      {loading && <div className="m-state">Loading payments...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Reference</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Type</th>
                <th>Received By</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((payment) => (
                <tr key={payment.id}>
                  <td className="m-cell-strong">{payment.id}</td>
                  <td>{payment.reference}</td>
                  <td>{payment.customer}</td>
                  <td className="m-cell-money">{formatCurrency(payment.amount)}</td>
                  <td>{payment.method}</td>
                  <td>{payment.type}</td>
                  <td>{payment.receivedBy}</td>
                  <td className="m-cell-muted">{formatDate(payment.date)}</td>
                  <td><ManagerStatusBadge status={payment.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No payments found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{filtered.length} payment(s) shown</span>
          <span><strong>Total:</strong> {formatCurrency(total)}</span>
        </div>
      </div>
    </>
  );
}
