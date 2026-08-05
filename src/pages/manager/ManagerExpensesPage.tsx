import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, CircleDollarSign, CalendarDays, PiggyBank } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { expenseCategories, formatCurrency, formatDate, type Expense } from "./mockData";
import { getExpenses, createExpense, deleteExpense } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerExpenses.css";

type ExpenseForm = {
  description: string;
  category: string;
  amount: string;
};

const emptyForm: ExpenseForm = { description: "", category: "Rent", amount: "" };

export default function ManagerExpensesPage() {
  const toast = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ExpenseForm>(emptyForm);
  const [deleting, setDeleting] = useState<Expense | null>(null);

  useEffect(() => {
    getExpenses()
      .then(setExpenses)
      .catch(() => setLoadError("Unable to load expenses. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const summary = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const monthPrefix = todayStr.slice(0, 7);
    const today = expenses.filter((expense) => expense.date === todayStr).reduce((sum, expense) => sum + expense.amount, 0);
    const month = expenses.filter((expense) => expense.date.startsWith(monthPrefix)).reduce((sum, expense) => sum + expense.amount, 0);
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    return { today, month, total };
  }, [expenses]);

  const summaryCards = [
    { label: "Today's Expenses", value: formatCurrency(summary.today), icon: CalendarDays, accent: "#2563eb", bg: "#eff6ff" },
    { label: "This Month", value: formatCurrency(summary.month), icon: CircleDollarSign, accent: "#f59e0b", bg: "#fffbeb" },
    { label: "Total Expenses", value: formatCurrency(summary.total), icon: PiggyBank, accent: "#ef4444", bg: "#fef2f2" }
  ];

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return expenses.filter((expense) => {
      if (query && !`${expense.description} ${expense.id} ${expense.recordedBy}`.toLowerCase().includes(query)) return false;
      if (categoryFilter !== "all" && expense.category !== categoryFilter) return false;
      return true;
    });
  }, [expenses, search, categoryFilter]);

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
  };

  const recordExpense = async () => {
    if (!form.description.trim()) {
      toast.show("Expense description is required.", "error");
      return;
    }
    if (!(Number(form.amount) > 0)) {
      toast.show("Enter a valid amount.", "error");
      return;
    }
    setSaving(true);
    try {
      await createExpense({
        title: form.description.trim(),
        category: form.category,
        amount: Number(form.amount),
        expenseDate: new Date().toISOString()
      });
      toast.show(`Expense of ${formatCurrency(Number(form.amount))} recorded.`);
      setFormOpen(false);
      setForm(emptyForm);
      const data = await getExpenses();
      setExpenses(data);
    } catch {
      toast.show("Failed to record expense. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await deleteExpense(deleting.id);
      toast.show(`Expense ${deleting.id} deleted.`);
      setDeleting(null);
      const data = await getExpenses();
      setExpenses(data);
    } catch {
      toast.show("Failed to delete expense. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ManagerPageHeader
        title="Expenses"
        subtitle="Track and categorise all business expenses."
        actions={
          <button type="button" className="m-btn m-btn--primary" onClick={() => setFormOpen(true)}>
            <Plus size={16} />
            Add Expense
          </button>
        }
      />

      <div className="m-grid m-grid--3">
        {summaryCards.map((card) => (
          <article className="m-stat-card" key={card.label}>
            <div className="m-stat-top">
              <span className="m-stat-label">{card.label}</span>
              <span className="m-stat-icon" style={{ backgroundColor: card.bg, color: card.accent }}>
                <card.icon size={20} />
              </span>
            </div>
            <div className="m-stat-value">{card.value}</div>
          </article>
        ))}
      </div>

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by description, ID or staff..."
        onReset={resetFilters}
      >
        <select className="m-select" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
          <option value="all">All categories</option>
          {expenseCategories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </ManagerFilterBar>

      {loading && <div className="m-state">Loading expenses...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Expense ID</th>
                <th>Description</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Recorded By</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            {!loading && (
              <tbody>
                {filtered.map((expense) => (
                  <tr key={expense.id}>
                    <td className="m-cell-strong">{expense.id}</td>
                    <td>{expense.description}</td>
                    <td><ManagerStatusBadge status={expense.category} /></td>
                    <td className="m-cell-money">{formatCurrency(expense.amount)}</td>
                    <td>{expense.paymentMethod}</td>
                    <td>{expense.recordedBy}</td>
                    <td className="m-cell-muted">{formatDate(expense.date)}</td>
                    <td className="m-table-actions">
                      <button type="button" className="m-icon-btn m-icon-btn--danger" title="Delete" onClick={() => setDeleting(expense)}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
        {!loading && filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No expenses found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{loading ? "Loading..." : `${filtered.length} expense(s) shown`}</span>
        </div>
      </div>

      {formOpen && (
        <ManagerModal
          title="Add Expense"
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={recordExpense} disabled={saving}>Record Expense</button>
            </>
          }
        >
          <div className="m-form-grid">
            <div className="m-field m-field--full">
              <label htmlFor="expense-description">Description</label>
              <input id="expense-description" className="m-input" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What was this expense for?" />
            </div>
            <div className="m-field">
              <label htmlFor="expense-category">Category</label>
              <select id="expense-category" className="m-select-input" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                {expenseCategories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="m-field">
              <label htmlFor="expense-amount">Amount</label>
              <input id="expense-amount" className="m-input" type="number" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="0.00" />
            </div>
          </div>
        </ManagerModal>
      )}

      {deleting && (
        <ManagerModal
          title="Delete Expense"
          onClose={() => setDeleting(null)}
          size="sm"
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="m-btn m-btn--danger" onClick={confirmDelete}>Delete Expense</button>
            </>
          }
        >
          <p style={{ color: "#475569", lineHeight: 1.6 }}>
            Are you sure you want to delete expense <strong>{deleting.id}</strong> ({deleting.description})? This action cannot be undone.
          </p>
        </ManagerModal>
      )}
    </>
  );
}
