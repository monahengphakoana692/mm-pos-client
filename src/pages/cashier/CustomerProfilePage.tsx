import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./css/CustomerProfile.css";

type Customer = {
  customerId: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  address: string | null;
};

type Product = {
  productName: string;
};

type SaleItem = {
  quantity: number;
  unitPrice: number;
  product: Product;
};

type Payment = {
  paymentId: number;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
};

type Sale = {
  saleId: number;
  invoiceNumber: string;
  total: number;
  saleDate: string;
  saleItems: SaleItem[];
  payments: Payment[];
};

type Layby = {
  laybyId: number;
  totalAmount: number;
  balance: number;
  status: string;
};

type ProfileResponse = {
  customer: Customer;
  sales: Sale[];
  laybys: Layby[];
  summary: {
    totalPurchases: number;
    totalPaid: number;
    outstandingBalance: number;
  };
};

export default function CustomerProfilePage() {
  const { customerId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/admin/customers/${customerId}/profile`);

        if (response.data.success) {
          const data = response.data.data;
          
          // Calculate outstanding balance from laybys only
          // Outstanding = sum of all layby balances (since laybys are credit)
          const outstandingFromLaybys = data.laybys.reduce(
            (sum: number, layby: Layby) => sum + Number(layby.balance),
            0
          );

          // Update the summary with correct outstanding balance
          data.summary.outstandingBalance = outstandingFromLaybys;

          setProfile(data);
        }
      } catch (err: any) {
        setError(
          err?.response?.data?.message || "Unable to load customer profile"
        );
      } finally {
        setLoading(false);
      }
    };

    if (customerId) {
      loadProfile();
    }
  }, [customerId]);

  if (loading) {
    return (
      <div className="customer-profile-page">
        <div className="profile-card">Loading customer profile...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="customer-profile-page">
        <div className="profile-card error">{error}</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="customer-profile-page">
        <div className="profile-card">No customer data found.</div>
      </div>
    );
  }

  return (
    <div className="customer-profile-page">
      <button
        className="back-button"
        onClick={() => navigate("/cashier/customers")}
      >
        ← Back to Customers
      </button>

      <div className="customer-header">
        <div>
          <p className="header-overline">Customer Profile</p>
          <h2>
            {profile.customer.firstName} {profile.customer.lastName}
          </h2>
          <p>📞 {profile.customer.phone}</p>
          <p>📧 {profile.customer.email || "No email"}</p>
        </div>
      </div>

      <div className="profile-summary">
        <div className="summary-box">
          <h4>Total Purchases</h4>
          <strong>M {profile.summary.totalPurchases.toFixed(2)}</strong>
        </div>

        <div className="summary-box">
          <h4>Total Paid</h4>
          <strong>M {profile.summary.totalPaid.toFixed(2)}</strong>
        </div>

        <div className="summary-box outstanding">
          <h4>Outstanding Balance</h4>
          <strong>M {profile.summary.outstandingBalance.toFixed(2)}</strong>
        </div>
      </div>

      <section className="profile-section">
        <h3>Purchases</h3>

        {profile.sales.length === 0 ? (
          <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
            No purchases found.
          </p>
        ) : (
          profile.sales.map((sale) => (
            <div className="purchase-card" key={sale.saleId}>
              <div className="purchase-header">
                <strong>Invoice: {sale.invoiceNumber}</strong>
                <span>M {Number(sale.total).toFixed(2)}</span>
              </div>
              <p>Date: {new Date(sale.saleDate).toLocaleDateString()}</p>
              <h4>Items Bought</h4>
              <ul>
                {sale.saleItems.map((item, index) => (
                  <li key={index}>
                    {item.product.productName} × {item.quantity} (M
                    {Number(item.unitPrice).toFixed(2)})
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      <section className="profile-section">
        <h3>Payments</h3>
        {profile.sales.flatMap((sale) => sale.payments).length === 0 ? (
          <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
            No payments found.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Method</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {profile.sales
                .flatMap((sale) => sale.payments)
                .map((payment) => (
                  <tr key={payment.paymentId}>
                    <td>{new Date(payment.paymentDate).toLocaleDateString()}</td>
                    <td>{payment.paymentMethod}</td>
                    <td>M {Number(payment.amount).toFixed(2)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="profile-section">
        <h3>Laybys</h3>
        {profile.laybys.length === 0 ? (
          <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
            No laybys found.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Total</th>
                <th>Balance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {profile.laybys.map((layby) => (
                <tr key={layby.laybyId}>
                  <td>M {Number(layby.totalAmount).toFixed(2)}</td>
                  <td>M {Number(layby.balance).toFixed(2)}</td>
                  <td>
                    <span className={`status status-${layby.status.toLowerCase()}`}>
                      {layby.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}