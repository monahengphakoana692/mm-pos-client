import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import api from "../services/api";
import ManagerDashboard from "../layouts/ManagerDashboard";

type LowInventoryItem = {
  productName: string;
  quantityAvailable: number;
};

type DashboardSummary = {
  cashFlowToday: number;
  writtenOrderValueToday: number;
  expensesToday: number;
  outstandingReceivables: number;
  orderArrears: number;
  laybyReserves: number;
  activeOrders: number;
  activeLaybys: number;
  lowInventoryCount: number;
  depletedInventoryCount: number;
  lowInventoryItems: LowInventoryItem[];
  mtdSalesValue: number;
  mtdReceipts: number;
  mtdNetCash: number;
};

type RoleOption = {
  roleId: number;
  roleName: string;
  description?: string | null;
};

type UserFormState = {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  email: string;
  phone: string;
  roleId: string;
  status: string;
};

const emptyForm: UserFormState = {
  firstName: "",
  lastName: "",
  username: "",
  password: "",
  email: "",
  phone: "",
  roleId: "",
  status: "ACTIVE"
};

export default function ManagerPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeView, setActiveView] = useState<"dashboard" | "register">("dashboard");
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [formData, setFormData] = useState<UserFormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await api.get("/admin/manager-summary");
        if (response.data.success) {
          setSummary(response.data.data);
        } else {
          setError(response.data.message || "Unable to load dashboard summary.");
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    const fetchRoles = async () => {
      try {
        const response = await api.get("/admin/roles");
        if (response.data.success) {
          setRoles(response.data.data || []);
        }
      } catch {
        setRoles([]);
      }
    };

    fetchSummary();
    fetchRoles();
  }, []);

  const handleFieldChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (formError) {
      setFormError("");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");
    setFormSuccess("");

    try {
      const response = await api.post("/admin/users/register", {
        ...formData,
        roleId: formData.roleId ? Number(formData.roleId) : null,
        status: formData.status || "ACTIVE"
      });

      if (response.data.success) {
        setFormSuccess("User registered successfully.");
        setFormData(emptyForm);
      } else {
        setFormError(response.data.message || "Unable to register this user.");
      }
    } catch (err: any) {
      setFormError(err?.response?.data?.message || "Unable to register this user.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ManagerDashboard
      activeAction={activeView === "register" ? "register" : "dashboard"}
      onActionSelect={(action) => {
        if (action === "register") {
          setActiveView("register");
        } else {
          setActiveView("dashboard");
        }
      }}
      topCards={
        activeView === "dashboard" && summary ? (
          <>
            <article className="dashboard-card">
              <p className="card-label">Cash Flow Today</p>
              <h2>M{summary.cashFlowToday.toFixed(2)}</h2>
              <p className="card-note">Payments collected today across till channels.</p>
              <p className="card-detail">Written order value today: M{summary.writtenOrderValueToday.toFixed(2)}</p>
            </article>
            <article className="dashboard-card">
              <p className="card-label">Expenses Today</p>
              <h2>M{summary.expensesToday.toFixed(2)}</h2>
              <p className="card-note">Wages, fuel expenditures, and logistical burn.</p>
              <p className="card-detail">Expenses / income ratio: {summary.cashFlowToday > 0 ? Math.round((summary.expensesToday / summary.cashFlowToday) * 100) : 0}%</p>
            </article>
            <article className="dashboard-card">
              <p className="card-label">Outstanding Receivables</p>
              <h2>M{summary.outstandingReceivables.toFixed(2)}</h2>
              <p className="card-note">Outstanding arrears pending active collections.</p>
              <div className="receivable-breakdown">
                <span>Order Arrears: M{summary.orderArrears.toFixed(2)}</span>
                <span>Layby Reserves: M{summary.laybyReserves.toFixed(2)}</span>
              </div>
            </article>
          </>
        ) : null
      }
    >
      {activeView === "register" ? (
        <div className="dashboard-module dashboard-module--wide">
          <div className="registration-header">
            <div>
              <p className="header-overline">Manager Console</p>
              <h3>Register a new user</h3>
            </div>
          </div>

          <form className="registration-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                <span>First name</span>
                <input name="firstName" value={formData.firstName} onChange={handleFieldChange} placeholder="Enter first name" required />
              </label>
              <label>
                <span>Last name</span>
                <input name="lastName" value={formData.lastName} onChange={handleFieldChange} placeholder="Enter last name" required />
              </label>
              <label>
                <span>Username</span>
                <input name="username" value={formData.username} onChange={handleFieldChange} placeholder="Choose a username" required />
              </label>
              <label>
                <span>Password</span>
                <input type="password" name="password" value={formData.password} onChange={handleFieldChange} placeholder="Create password" required />
              </label>
              <label>
                <span>Email</span>
                <input type="email" name="email" value={formData.email} onChange={handleFieldChange} placeholder="Email address" />
              </label>
              <label>
                <span>Phone</span>
                <input name="phone" value={formData.phone} onChange={handleFieldChange} placeholder="Phone number" />
              </label>
              <label>
                <span>Role</span>
                <select name="roleId" value={formData.roleId} onChange={handleFieldChange} required>
                  <option value="">Select a role</option>
                  {roles.map((role) => (
                    <option key={role.roleId} value={role.roleId}>
                      {role.roleName}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Status</span>
                <select name="status" value={formData.status} onChange={handleFieldChange}>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </label>
            </div>

            {formError && <p className="form-message form-message--error">{formError}</p>}
            {formSuccess && <p className="form-message form-message--success">{formSuccess}</p>}

            <div className="form-actions">
              <button type="submit" className="submit-button" disabled={submitting}>
                {submitting ? "Saving..." : "Submit"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <>
          {loading && (
            <div className="dashboard-module dashboard-module--wide">
              <h3>Loading dashboard summary...</h3>
            </div>
          )}

          {error && (
            <div className="dashboard-module dashboard-module--wide">
              <h3>Dashboard Error</h3>
              <p>{error}</p>
            </div>
          )}

          {summary && (
            <>
              <div className="dashboard-row-cards">
                <article className="dashboard-card dashboard-card--compact">
                  <p className="card-label">Active Orders</p>
                  <h2>{summary.activeOrders}</h2>
                  <p className="card-note">contracts</p>
                </article>
                <article className="dashboard-card dashboard-card--compact">
                  <p className="card-label">Layby Reserves</p>
                  <h2>{summary.activeLaybys}</h2>
                  <p className="card-note">active</p>
                </article>
                <article className="dashboard-card dashboard-card--compact">
                  <p className="card-label">Low Inventory</p>
                  <h2>{summary.lowInventoryCount}</h2>
                  <p className="card-note">articles</p>
                </article>
                <article className="dashboard-card dashboard-card--compact">
                  <p className="card-label">Depleted Cards</p>
                  <h2>{summary.depletedInventoryCount}</h2>
                  <p className="card-note">empty</p>
                </article>
              </div>

              <div className="dashboard-grid dashboard-grid--two">
                <article className="dashboard-card dashboard-card--dark dashboard-card--wide">
                  <h3>MTD Executive Performance</h3>
                  <div className="performance-row">
                    <div>
                      <p className="metric-label">New sales contract value MTD</p>
                      <p className="metric-value">M{summary.mtdSalesValue.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="metric-label">Cash receipts collected MTD</p>
                      <p className="metric-value">M{summary.mtdReceipts.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="performance-footer">
                    <p>Net realized cash MTD: <strong>M{summary.mtdNetCash.toFixed(2)}</strong></p>
                  </div>
                </article>

                <article className="dashboard-card dashboard-card--alerts dashboard-card--wide">
                  <div className="alerts-header">
                    <h3>Critical Attention Alerts</h3>
                    <span className="badge">Automatic Scanner</span>
                  </div>
                  {summary.lowInventoryItems.map((item) => (
                    <div key={item.productName} className="alert-row alert-row--warning">
                      <strong>{item.productName}</strong>
                      <p>Current available: {item.quantityAvailable} units</p>
                    </div>
                  ))}
                  {!summary.lowInventoryItems.length && (
                    <div className="alert-row alert-row--info">
                      <p>No low stock alerts at this time.</p>
                    </div>
                  )}
                </article>
              </div>
            </>
          )}
        </>
      )}
    </ManagerDashboard>
  );
}
