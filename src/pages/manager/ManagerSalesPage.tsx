import { useEffect, useMemo, useState } from "react";
import { Eye, Printer, Download } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { paymentMethods, saleStatuses, formatCurrency, formatDate, type Sale } from "./mockData";
import { getSales } from "../../services/managerApi";
import { downloadCsv, printHtml, stamp } from "../../services/exportUtils";
import "./css/ManagerShared.css";
import "./css/ManagerSales.css";

type DateFilter = "all" | "today" | "week" | "month";

const dateFilterOptions: { value: DateFilter; label: string }[] = [
  { value: "all", label: "All dates" },
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" }
];

function matchesDateFilter(date: string, filter: DateFilter): boolean {
  const today = new Date();
  const toDateStr = (d: Date): string =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  if (filter === "all") return true;
  if (filter === "today") return date === toDateStr(today);
  if (filter === "week") {
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 6);
    const target = new Date(date);
    return target >= new Date(toDateStr(weekAgo)) && target <= new Date(toDateStr(today));
  }
  return date.startsWith(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`);
}

export default function ManagerSalesPage() {
  const toast = useToast();
  const [salesData, setSalesData] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [cashierFilter, setCashierFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  useEffect(() => {
    getSales()
      .then((data) => setSalesData(data))
      .catch(() => setLoadError("Unable to load sales. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const cashiers = useMemo(
    () => Array.from(new Set(salesData.map((sale) => sale.cashier))).sort(),
    [salesData]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return salesData.filter((sale) => {
      if (query && !`${sale.id} ${sale.customer} ${sale.cashier}`.toLowerCase().includes(query)) return false;
      if (dateFilter !== "all" && !matchesDateFilter(sale.date, dateFilter)) return false;
      if (cashierFilter !== "all" && sale.cashier !== cashierFilter) return false;
      if (methodFilter !== "all" && sale.paymentMethod !== methodFilter) return false;
      if (statusFilter !== "all" && sale.status !== statusFilter) return false;
      return true;
    });
  }, [search, dateFilter, cashierFilter, methodFilter, statusFilter, salesData]);

  const totalAmount = filtered.reduce((sum, sale) => sum + sale.total, 0);

  const resetFilters = () => {
    setSearch("");
    setDateFilter("all");
    setCashierFilter("all");
    setMethodFilter("all");
    setStatusFilter("all");
  };

  const handlePrint = (sale: Sale) => {
    printHtml(
      `Receipt ${sale.id}`,
      `<h1>Sales Receipt</h1>
<p>Invoice: ${sale.id}</p>
<p>Customer: ${sale.customer}</p>
<p>Cashier: ${sale.cashier}</p>
<p>Date: ${formatDate(sale.date)}</p>
<p>Payment Method: ${sale.paymentMethod}</p>
<p>Status: ${sale.status}</p>
<h2>Items</h2>
<table>
<thead><tr><th>Items</th><th>Subtotal</th><th>Discount</th><th>Tax</th><th>Total</th></tr></thead>
<tbody><tr><td>${sale.items} item(s)</td><td>${formatCurrency(sale.subtotal)}</td><td>${formatCurrency(sale.discount)}</td><td>${formatCurrency(sale.tax)}</td><td>${formatCurrency(sale.total)}</td></tr></tbody>
</table>
<p class="total">Total: ${formatCurrency(sale.total)}</p>`
    );
  };

  const handleExport = () => {
    downloadCsv(`sales-${stamp()}.csv`, [
      ["Invoice", "Customer", "Cashier", "Items", "Subtotal", "Discount", "Tax", "Total", "Payment Method", "Status", "Date"],
      ...filtered.map((sale) => [sale.id, sale.customer, sale.cashier, sale.items, sale.subtotal, sale.discount, sale.tax, sale.total, sale.paymentMethod, sale.status, sale.date])
    ]);
    toast.show(`Exported ${filtered.length} sale(s) to CSV.`);
  };

  return (
    <>
      <ManagerPageHeader
        title="Sales Management"
        subtitle="View and manage all sales transactions across the business."
        actions={
          <button
            type="button"
            className="m-btn m-btn--outline"
            onClick={handleExport}
          >
            <Download size={16} />
            Export CSV
          </button>
        }
      />

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by invoice, customer or cashier..."
        onReset={resetFilters}
      >
        <select className="m-select" value={dateFilter} onChange={(event) => setDateFilter(event.target.value as DateFilter)}>
          {dateFilterOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <select className="m-select" value={cashierFilter} onChange={(event) => setCashierFilter(event.target.value)}>
          <option value="all">All cashiers</option>
          {cashiers.map((cashier) => (
            <option key={cashier} value={cashier}>{cashier}</option>
          ))}
        </select>
        <select className="m-select" value={methodFilter} onChange={(event) => setMethodFilter(event.target.value)}>
          <option value="all">All payment methods</option>
          {paymentMethods.map((method) => (
            <option key={method} value={method}>{method}</option>
          ))}
        </select>
        <select className="m-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">All statuses</option>
          {saleStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </ManagerFilterBar>

      {loading && <div className="m-state">Loading sales...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Invoice Number</th>
                <th>Customer</th>
                <th>Cashier</th>
                <th>Items</th>
                <th>Subtotal</th>
                <th>Discount</th>
                <th>Tax</th>
                <th>Total</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sale) => (
                <tr key={sale.id}>
                  <td className="m-cell-strong">{sale.id}</td>
                  <td>{sale.customer}</td>
                  <td>{sale.cashier}</td>
                  <td>{sale.items}</td>
                  <td className="m-cell-money">{formatCurrency(sale.subtotal)}</td>
                  <td className="m-cell-money">{formatCurrency(sale.discount)}</td>
                  <td className="m-cell-money">{formatCurrency(sale.tax)}</td>
                  <td className="m-cell-money">{formatCurrency(sale.total)}</td>
                  <td>{sale.paymentMethod}</td>
                  <td><ManagerStatusBadge status={sale.status} /></td>
                  <td className="m-cell-muted">{formatDate(sale.date)}</td>
                  <td className="m-table-actions">
                    <div className="sales-actions">
                      <button type="button" className="m-icon-btn" title="View" onClick={() => setSelectedSale(sale)}>
                        <Eye size={16} />
                      </button>
                      <button type="button" className="m-icon-btn" title="Print" onClick={() => handlePrint(sale)}>
                        <Printer size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && (
          <div className="m-empty-state">
            <SearchEmpty />
            <p>No sales found matching your filters. Try adjusting the search criteria.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{filtered.length} sale(s) shown</span>
          <span className="sales-total"><strong>Total:</strong> {formatCurrency(totalAmount)}</span>
        </div>
      </div>

      {selectedSale && (
        <ManagerModal
          title={`Sale Details — ${selectedSale.id}`}
          onClose={() => setSelectedSale(null)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setSelectedSale(null)}>Close</button>
              <button type="button" className="m-btn m-btn--primary" onClick={() => { handlePrint(selectedSale); setSelectedSale(null); }}>
                <Printer size={16} />
                Print
              </button>
            </>
          }
        >
          <div className="m-info-grid">
            <div className="m-info-item"><span>Invoice Number</span><strong>{selectedSale.id}</strong></div>
            <div className="m-info-item"><span>Customer</span><strong>{selectedSale.customer}</strong></div>
            <div className="m-info-item"><span>Cashier</span><strong>{selectedSale.cashier}</strong></div>
            <div className="m-info-item"><span>Items</span><strong>{selectedSale.items}</strong></div>
            <div className="m-info-item"><span>Payment Method</span><strong>{selectedSale.paymentMethod}</strong></div>
            <div className="m-info-item"><span>Status</span><strong><ManagerStatusBadge status={selectedSale.status} /></strong></div>
            <div className="m-info-item"><span>Subtotal</span><strong>{formatCurrency(selectedSale.subtotal)}</strong></div>
            <div className="m-info-item"><span>Discount</span><strong>{formatCurrency(selectedSale.discount)}</strong></div>
            <div className="m-info-item"><span>Tax</span><strong>{formatCurrency(selectedSale.tax)}</strong></div>
            <div className="m-info-item"><span>Total</span><strong>{formatCurrency(selectedSale.total)}</strong></div>
            <div className="m-info-item m-info-item--full"><span>Date</span><strong>{formatDate(selectedSale.date)}</strong></div>
          </div>
        </ManagerModal>
      )}
    </>
  );
}

function SearchEmpty() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
