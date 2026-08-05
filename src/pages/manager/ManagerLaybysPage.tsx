import { useEffect, useMemo, useState } from "react";
import { Package, CheckCircle2, Timer, CircleDollarSign, Eye, ReceiptText, Plus, Ban } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { formatCurrency, formatDate, type Layby } from "./mockData";
import { getLaybys, addLaybyPayment, cancelLayby } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerLaybys.css";

export default function ManagerLaybysPage() {
  const toast = useToast();
  const [laybys, setLaybys] = useState<Layby[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [viewingLayby, setViewingLayby] = useState<Layby | null>(null);
  const [viewingPayments, setViewingPayments] = useState<Layby | null>(null);
  const [payingLayby, setPayingLayby] = useState<Layby | null>(null);
  const [cancellingLayby, setCancellingLayby] = useState<Layby | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");

  useEffect(() => {
    getLaybys()
      .then(setLaybys)
      .catch(() => setLoadError("Unable to load laybys. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const summary = useMemo(() => {
    const active = laybys.filter((item) => item.status === "Active");
    const completed = laybys.filter((item) => item.status === "Completed");
    const expired = laybys.filter((item) => item.status === "Expired");
    const outstanding = laybys.filter((item) => item.status === "Active").reduce((sum, item) => sum + item.balance, 0);
    return { active: active.length, completed: completed.length, expired: expired.length, outstanding };
  }, [laybys]);

  const summaryCards = [
    { label: "Active Laybys", value: String(summary.active), icon: Package, accent: "#2563eb", bg: "#eff6ff" },
    { label: "Completed Laybys", value: String(summary.completed), icon: CheckCircle2, accent: "#10b981", bg: "#ecfdf5" },
    { label: "Expired Laybys", value: String(summary.expired), icon: Timer, accent: "#ef4444", bg: "#fef2f2" },
    { label: "Outstanding Layby Balance", value: formatCurrency(summary.outstanding), icon: CircleDollarSign, accent: "#8b5cf6", bg: "#f5f3ff" }
  ];

  const openAddPayment = (layby: Layby) => {
    setPayingLayby(layby);
    setPaymentAmount("");
  };

  const addPayment = async () => {
    if (!payingLayby) return;
    const amount = Number(paymentAmount);
    if (!amount || amount <= 0) {
      toast.show("Please enter a valid payment amount.", "error");
      return;
    }
    if (amount > payingLayby.balance) {
      toast.show("Payment amount cannot exceed the outstanding balance.", "error");
      return;
    }
    const target = payingLayby;
    setPayingLayby(null);
    try {
      await addLaybyPayment(target.id, amount, "Cash");
      const refreshed = await getLaybys();
      setLaybys(refreshed);
      toast.show(`Payment of ${formatCurrency(amount)} recorded for ${target.id}.`);
    } catch (error) {
      toast.show("Unable to record payment. Please try again.", "error");
    }
  };

  const confirmCancel = async () => {
    if (!cancellingLayby) return;
    const target = cancellingLayby;
    setCancellingLayby(null);
    try {
      await cancelLayby(target.id);
      const refreshed = await getLaybys();
      setLaybys(refreshed);
      toast.show(`Layby ${target.id} has been cancelled.`);
    } catch (error) {
      toast.show("Unable to cancel layby. Please try again.", "error");
    }
  };

  return (
    <>
      <ManagerPageHeader
        title="Layby Management"
        subtitle="Monitor all layby agreements, balances and payment progress."
      />

      <div className="m-grid m-grid--4">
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

      {loading && <div className="m-state">Loading laybys...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}
      {!loading && laybys.length === 0 && <div className="m-empty">No laybys found.</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Layby Number</th>
                <th>Customer</th>
                <th>Total Amount</th>
                <th>Deposit</th>
                <th>Paid Amount</th>
                <th>Balance</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th>Created By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {laybys.map((layby) => (
                <tr key={layby.id}>
                  <td className="m-cell-strong">{layby.id}</td>
                  <td>{layby.customer}</td>
                  <td className="m-cell-money">{formatCurrency(layby.totalAmount)}</td>
                  <td className="m-cell-money">{formatCurrency(layby.deposit)}</td>
                  <td className="m-cell-money">{formatCurrency(layby.paidAmount)}</td>
                  <td className="m-cell-money">{formatCurrency(layby.balance)}</td>
                  <td className="m-cell-muted">{formatDate(layby.expiryDate)}</td>
                  <td><ManagerStatusBadge status={layby.status} /></td>
                  <td>{layby.createdBy}</td>
                  <td className="m-table-actions">
                    <div className="layby-actions">
                      <button type="button" className="m-icon-btn" title="View Layby" onClick={() => setViewingLayby(layby)}>
                        <Eye size={16} />
                      </button>
                      <button type="button" className="m-icon-btn" title="View Payments" onClick={() => setViewingPayments(layby)}>
                        <ReceiptText size={16} />
                      </button>
                      <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={() => openAddPayment(layby)}>
                        <Plus size={14} />
                        Add Payment
                      </button>
                      {layby.status === "Active" && (
                        <button type="button" className="m-btn m-btn--danger-outline m-btn--sm" onClick={() => setCancellingLayby(layby)}>
                          <Ban size={14} />
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {viewingLayby && (
        <ManagerModal
          title={`Layby Details — ${viewingLayby.id}`}
          onClose={() => setViewingLayby(null)}
          footer={<button type="button" className="m-btn m-btn--primary" onClick={() => setViewingLayby(null)}>Close</button>}
        >
          <div className="m-info-grid">
            <div className="m-info-item"><span>Layby Number</span><strong>{viewingLayby.id}</strong></div>
            <div className="m-info-item"><span>Customer</span><strong>{viewingLayby.customer}</strong></div>
            <div className="m-info-item"><span>Total Amount</span><strong>{formatCurrency(viewingLayby.totalAmount)}</strong></div>
            <div className="m-info-item"><span>Deposit</span><strong>{formatCurrency(viewingLayby.deposit)}</strong></div>
            <div className="m-info-item"><span>Paid Amount</span><strong>{formatCurrency(viewingLayby.paidAmount)}</strong></div>
            <div className="m-info-item"><span>Balance</span><strong>{formatCurrency(viewingLayby.balance)}</strong></div>
            <div className="m-info-item"><span>Expiry Date</span><strong>{formatDate(viewingLayby.expiryDate)}</strong></div>
            <div className="m-info-item"><span>Status</span><strong><ManagerStatusBadge status={viewingLayby.status} /></strong></div>
            <div className="m-info-item"><span>Created By</span><strong>{viewingLayby.createdBy}</strong></div>
            <div className="m-info-item"><span>Start Date</span><strong>{formatDate(viewingLayby.date)}</strong></div>
          </div>
        </ManagerModal>
      )}

      {viewingPayments && (
        <ManagerModal
          title={`Payments — ${viewingPayments.id}`}
          onClose={() => setViewingPayments(null)}
          footer={<button type="button" className="m-btn m-btn--primary" onClick={() => setViewingPayments(null)}>Close</button>}
        >
          <div className="m-table-scroll">
            <table className="m-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Received By</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {viewingPayments.payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="m-cell-strong">{payment.id}</td>
                    <td className="m-cell-money">{formatCurrency(payment.amount)}</td>
                    <td>{payment.method}</td>
                    <td>{payment.receivedBy}</td>
                    <td className="m-cell-muted">{formatDate(payment.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {viewingPayments.payments.length === 0 && (
            <div className="m-empty-state"><p>No payments recorded for this layby.</p></div>
          )}
        </ManagerModal>
      )}

      {payingLayby && (
        <ManagerModal
          title={`Add Payment — ${payingLayby.id}`}
          onClose={() => setPayingLayby(null)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setPayingLayby(null)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={addPayment}>Record Payment</button>
            </>
          }
        >
          <div className="m-detail-rows" style={{ marginBottom: "1rem" }}>
            <div className="m-detail-row"><span>Customer</span><span>{payingLayby.customer}</span></div>
            <div className="m-detail-row"><span>Outstanding Balance</span><span>{formatCurrency(payingLayby.balance)}</span></div>
          </div>
          <div className="m-field">
            <label htmlFor="layby-payment-amount">Payment amount</label>
            <input
              id="layby-payment-amount"
              className="m-input"
              type="number"
              min="1"
              value={paymentAmount}
              onChange={(event) => setPaymentAmount(event.target.value)}
              placeholder="Enter amount"
            />
          </div>
          <p className="m-note">The payment is saved to the server and the layby balance is updated.</p>
        </ManagerModal>
      )}

      {cancellingLayby && (
        <ManagerModal
          title="Cancel Layby"
          onClose={() => setCancellingLayby(null)}
          size="sm"
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setCancellingLayby(null)}>Keep Layby</button>
              <button type="button" className="m-btn m-btn--danger" onClick={confirmCancel}>Yes, Cancel Layby</button>
            </>
          }
        >
          <p style={{ color: "#475569", lineHeight: 1.6 }}>
            Are you sure you want to cancel layby <strong>{cancellingLayby.id}</strong> for{" "}
            <strong>{cancellingLayby.customer}</strong>? This action cannot be undone.
          </p>
        </ManagerModal>
      )}
    </>
  );
}
