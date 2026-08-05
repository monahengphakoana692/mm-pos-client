import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import ManagerStatusBadge from "../manager/components/ManagerStatusBadge";
import "../manager/css/ManagerShared.css";

type Order = {
  saleId: number;
  invoiceNumber: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentStatus: string;
  saleDate: string;
};

type CustomerDetail = {
  customerId: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
};

export default function CashierCustomerOrdersPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCustomerAndOrders = async () => {
      try {
        setLoading(true);
        const customerId_num = Number(customerId);

        const customerRes = await api.get(`/admin/customers/${customerId_num}`);
        if (customerRes.data.success) {
          setCustomer(customerRes.data.data);
        }

        const ordersRes = await api.get(`/admin/customers/${customerId_num}/orders`);
        if (ordersRes.data.success) {
          setOrders(ordersRes.data.data || []);
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "Unable to load customer orders.");
      } finally {
        setLoading(false);
      }
    };

    if (customerId) {
      fetchCustomerAndOrders();
    }
  }, [customerId]);

  return (
    <div className="m-grid" style={{ maxWidth: 1024, margin: "0 auto" }}>
      <ManagerPageHeader
        title={
          customer
            ? `Orders for ${customer.firstName} ${customer.lastName}`
            : "Customer Orders"
        }
        subtitle={
          customer
            ? `${customer.phone}${customer.email ? ` | ${customer.email}` : ""}`
            : "Cashier Console"
        }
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

      {loading && (
        <div className="m-loading">
          <div className="m-spinner" />
          <p>Loading orders...</p>
        </div>
      )}
      {error && (
        <div className="m-card">
          <p style={{ color: "#dc2626" }}>{error}</p>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="m-empty-state">
          <p>No orders found for this customer.</p>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="m-table-wrap">
          <div className="m-table-scroll">
            <table className="m-table">
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Subtotal</th>
                  <th>Discount</th>
                  <th>Tax</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.saleId}>
                    <td className="m-cell-strong">{order.invoiceNumber}</td>
                    <td className="m-cell-money">M{Number(order.subtotal).toFixed(2)}</td>
                    <td className="m-cell-money">M{Number(order.discount).toFixed(2)}</td>
                    <td className="m-cell-money">M{Number(order.tax).toFixed(2)}</td>
                    <td className="m-cell-money">M{Number(order.total).toFixed(2)}</td>
                    <td>
                      <ManagerStatusBadge status={order.paymentStatus} />
                    </td>
                    <td>{new Date(order.saleDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="m-table-footer">
            <span>Customer orders</span>
            <span>{orders.length} order{orders.length === 1 ? "" : "s"}</span>
          </div>
        </div>
      )}
    </div>
  );
}