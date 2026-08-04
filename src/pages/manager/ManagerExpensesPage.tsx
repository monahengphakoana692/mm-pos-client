import { useMemo, useState } from "react";
import { Plus, Trash2, CircleDollarSign, CalendarDays, PiggyBank } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { expenses as initialExpenses, expenseCategories, paymentMethods, formatCurrency, formatDate, type Expense } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerExpenses.css";

type ExpenseForm = {
  description: string;
  category: string;
  amount: string;
  paymentMethod: string;
};

const emptyForm: ExpenseForm = { description: "", category: "Rent", amount: "", paymentMethod: "Cash" };

export default function ManagerExpensesPage() {
  const toast = useToast();
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ExpenseForm>(emptyForm);
  const [deleting, setDeleting] = useState<Expense | null>(null);

  const summary = useMemo(() => {
    const today = expenses.filter((expense) => expense.date === "2026-08-04").reduce((sum, expense) => sum + expense.amount, 0);
    const month = expenses.filter((expense) => expense.date.startsWith("2026-08")).reduce((sum, expense) => sum + expense.amount, 0);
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

  const createExpense = () => {
    if (!form.description.trim()) {
      toast.show("Expense description is required.", "error");
      return;
    }
    const newExpense: Expense = {
      id: `EXP-${Math.floor(9000 + Math.random() * 900)}`,
      description: form.description,
      category: form.category,
      amount: Number(form.amount) || 0,
      paymentMethod: form.paymentMethod as Expense["paymentMethod"],
      recordedBy: "Manager",
      date: "2026-08-04"
    };
    setExpenses((current) => [newExpense, ...current]);
    toast.show(`Expense of ${formatCurrency(newExpense.amount)} recorded.`);
    setFormOpen(false);
    setForm(emptyForm);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setExpenses((current) => current.filter((expense) => expense.id !== deleting.id));
    toast.show(`Expense ${deleting.id} deleted.`);
    setDeleting(null);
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
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No expenses found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{filtered.length} expense(s) shown</span>
        </div>
      </div>

      {formOpen && (
        <ManagerModal
          title="Add Expense"
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={createExpense}>Record Expense</button>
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
            <div className="m-field m-field--full">
              <label htmlFor="expense-method">Payment method</label>
              <select id="expense-method" className="m-select-input" value={form.paymentMethod} onChange={(event) => setForm({ ...form, paymentMethod: event.target.value })}>
                {paymentMethods.map((method) => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="m-note">Expense recording will be connected to the backend later. For now this updates local state only.</p>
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
