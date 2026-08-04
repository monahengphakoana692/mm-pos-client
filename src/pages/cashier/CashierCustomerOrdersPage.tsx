import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./cashier.css";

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
    <div className="customer-orders-page">
      <div className="customer-orders-page__header">
        <button className="back-button" onClick={() => navigate("/cashier/customers")}>
          ← Back to Customers
        </button>
        {customer && (
          <div>
            <p className="header-overline">Cashier Console</p>
            <h3>
              Orders for {customer.firstName} {customer.lastName}
            </h3>
            <p className="customer-info">
              📞 {customer.phone} {customer.email && `| 📧 ${customer.email}`}
            </p>
          </div>
        )}
      </div>

      {loading && <div className="dashboard-module"><p>Loading orders...</p></div>}
      {error && <div className="dashboard-module"><p className="form-message form-message--error">{error}</p></div>}

      {!loading && !error && orders.length === 0 && (
        <div className="dashboard-module">
          <p>No orders found for this customer.</p>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="orders-table">
          <table>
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
                  <td>{order.invoiceNumber}</td>
                  <td>M{Number(order.subtotal).toFixed(2)}</td>
                  <td>M{Number(order.discount).toFixed(2)}</td>
                  <td>M{Number(order.tax).toFixed(2)}</td>
                  <td><strong>M{Number(order.total).toFixed(2)}</strong></td>
                  <td>
                    <span className={`status-badge${order.paymentStatus === "PAID" ? " status-badge--paid" : order.paymentStatus === "PARTIAL" ? " status-badge--partial" : " status-badge--pending"}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td>{new Date(order.saleDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
