import { useMemo, useState } from "react";
import { Eye, Printer, RotateCcw, Download } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { sales, cashiers, paymentMethods, saleStatuses, formatCurrency, formatDate, type Sale } from "./mockData";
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
  if (filter === "all") return true;
  if (filter === "today") return date === "2026-08-04";
  if (filter === "week") {
    const day = Number(date.slice(8, 10));
    const month = date.slice(0, 7);
    return month === "2026-08" && day >= 28;
  }
  return date.startsWith("2026-08");
}

export default function ManagerSalesPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [cashierFilter, setCashierFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sales.filter((sale) => {
      if (query && !`${sale.id} ${sale.customer} ${sale.cashier}`.toLowerCase().includes(query)) return false;
      if (dateFilter !== "all" && !matchesDateFilter(sale.date, dateFilter)) return false;
      if (cashierFilter !== "all" && sale.cashier !== cashierFilter) return false;
      if (methodFilter !== "all" && sale.paymentMethod !== methodFilter) return false;
      if (statusFilter !== "all" && sale.status !== statusFilter) return false;
      return true;
    });
  }, [search, dateFilter, cashierFilter, methodFilter, statusFilter]);

  const totalAmount = filtered.reduce((sum, sale) => sum + sale.total, 0);

  const resetFilters = () => {
    setSearch("");
    setDateFilter("all");
    setCashierFilter("all");
    setMethodFilter("all");
    setStatusFilter("all");
  };

  const handlePrint = (sale: Sale) => {
    toast.show(`Print receipt for ${sale.id} will be connected to the backend later.`, "info");
  };

  const handleRefund = (sale: Sale) => {
    toast.show(`Refund for ${sale.id} will be connected to the backend later.`, "info");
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
            onClick={() => toast.show("Sales export will be connected to the backend later.", "info")}
          >
            <Download size={16} />
            Export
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
                      <button type="button" className="m-icon-btn m-icon-btn--danger" title="Refund" onClick={() => handleRefund(sale)}>
                        <RotateCcw size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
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
          <p className="m-note">Full sale details will be connected to the backend later.</p>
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
