import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import ManagerStatusBadge from "../manager/components/ManagerStatusBadge";
import "../manager/css/ManagerShared.css";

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
      <div className="m-grid" style={{ maxWidth: 1024, margin: "0 auto" }}>
        <ManagerPageHeader
          title="Customer Profile"
          subtitle="Cashier Console"
          actions={
            <button
              type="button"
              className="m-btn m-btn--outline m-btn--sm"
              onClick={() => navigate("/cashier/customers")}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Customers
            </button>
          }
        />
        <div className="m-loading">
          <div className="m-spinner" />
          <p>Loading customer profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-grid" style={{ maxWidth: 1024, margin: "0 auto" }}>
        <ManagerPageHeader
          title="Customer Profile"
          subtitle="Cashier Console"
          actions={
            <button
              type="button"
              className="m-btn m-btn--outline m-btn--sm"
              onClick={() => navigate("/cashier/customers")}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Customers
            </button>
          }
        />
        <div className="m-card">
          <p style={{ color: "#dc2626" }}>{error}</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="m-grid" style={{ maxWidth: 1024, margin: "0 auto" }}>
        <ManagerPageHeader
          title="Customer Profile"
          subtitle="Cashier Console"
          actions={
            <button
              type="button"
              className="m-btn m-btn--outline m-btn--sm"
              onClick={() => navigate("/cashier/customers")}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Customers
            </button>
          }
        />
        <div className="m-empty-state">
          <p>No customer data found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="m-grid" style={{ maxWidth: 1024, margin: "0 auto" }}>
      <ManagerPageHeader
        title={`${profile.customer.firstName} ${profile.customer.lastName}`}
        subtitle="Customer Profile"
        actions={
          <button
            type="button"
            className="m-btn m-btn--outline m-btn--sm"
            onClick={() => navigate("/cashier/customers")}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Customers
          </button>
        }
      />

      <div className="m-card">
        <div className="m-card-header">
          <div>
            <h3>Contact Information</h3>
            <p>{profile.customer.phone}</p>
          </div>
        </div>
        <div className="m-info-grid">
          <div className="m-info-item">
            <span>Phone</span>
            <strong>{profile.customer.phone}</strong>
          </div>
          <div className="m-info-item">
            <span>Email</span>
            <strong>{profile.customer.email || "No email"}</strong>
          </div>
          <div className="m-info-item m-info-item--full">
            <span>Total Purchases</span>
            <strong>M {profile.summary.totalPurchases.toFixed(2)}</strong>
          </div>
          <div className="m-info-item">
            <span>Total Paid</span>
            <strong>M {profile.summary.totalPaid.toFixed(2)}</strong>
          </div>
          <div className="m-info-item">
            <span>Outstanding Balance</span>
            <strong>M {profile.summary.outstandingBalance.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      <section className="m-card">
        <div className="m-card-header">
          <div>
            <h3>Purchases</h3>
            <p>{profile.sales.length} purchase{profile.sales.length === 1 ? "" : "s"}</p>
          </div>
        </div>

        {profile.sales.length === 0 ? (
          <div className="m-empty-state">
            <p>No purchases found.</p>
          </div>
        ) : (
          <div className="m-grid">
            {profile.sales.map((sale) => (
              <div className="m-card" key={sale.saleId}>
                <div className="m-detail-rows">
                  <div className="m-detail-row">
                    <span>Invoice</span>
                    <span>{sale.invoiceNumber}</span>
                  </div>
                  <div className="m-detail-row">
                    <span>Date</span>
                    <span>{new Date(sale.saleDate).toLocaleDateString()}</span>
                  </div>
                  <div className="m-detail-row">
                    <span>Total</span>
                    <span>M {Number(sale.total).toFixed(2)}</span>
                  </div>
                </div>
                <h4 className="m-subsection-title">Items Bought</h4>
                <div className="m-detail-rows">
                  {sale.saleItems.map((item, index) => (
                    <div className="m-detail-row" key={index}>
                      <span>{item.product.productName} × {item.quantity}</span>
                      <span>M{Number(item.unitPrice).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="m-card">
        <div className="m-card-header">
          <div>
            <h3>Payments</h3>
            <p>
              {profile.sales.flatMap((sale) => sale.payments).length} payment
              {profile.sales.flatMap((sale) => sale.payments).length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {profile.sales.flatMap((sale) => sale.payments).length === 0 ? (
          <div className="m-empty-state">
            <p>No payments found.</p>
          </div>
        ) : (
          <div className="m-table-wrap">
            <div className="m-table-scroll">
              <table className="m-table">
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
                        <td className="m-cell-money">M {Number(payment.amount).toFixed(2)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="m-table-footer">
              <span>Payments</span>
              <span>
                {profile.sales.flatMap((sale) => sale.payments).length} payment
                {profile.sales.flatMap((sale) => sale.payments).length === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        )}
      </section>

      <section className="m-card">
        <div className="m-card-header">
          <div>
            <h3>Laybys</h3>
            <p>{profile.laybys.length} layb{profile.laybys.length === 1 ? "y" : "ys"}</p>
          </div>
        </div>

        {profile.laybys.length === 0 ? (
          <div className="m-empty-state">
            <p>No laybys found.</p>
          </div>
        ) : (
          <div className="m-table-wrap">
            <div className="m-table-scroll">
              <table className="m-table">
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
                      <td className="m-cell-money">M {Number(layby.totalAmount).toFixed(2)}</td>
                      <td className="m-cell-money">M {Number(layby.balance).toFixed(2)}</td>
                      <td>
                        <ManagerStatusBadge status={layby.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="m-table-footer">
              <span>Laybys</span>
              <span>{profile.laybys.length} layb{profile.laybys.length === 1 ? "y" : "ys"}</span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}