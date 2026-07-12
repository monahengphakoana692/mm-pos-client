import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./cashier.css";

type Customer = {
  customerId: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  address: string | null;
  registrationDate: string;
  status: boolean;
};

export default function CashierCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const response = await api.get("/admin/customers");
        if (response.data.success) {
          setCustomers(response.data.data || []);
        } else {
          setError(response.data.message || "Unable to load customers.");
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "Unable to load customers.");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const handleViewOrders = (customerId: number) => {
    navigate(`/cashier/customer/${customerId}/orders`);
  };

  return (
    <div className="customers-page">
      <div className="customers-page__header">
        <div>
          <p className="header-overline">Cashier Console</p>
          <h3>Customer Directory</h3>
        </div>
      </div>

      {loading && <div className="dashboard-module"><p>Loading customers...</p></div>}
      {error && <div className="dashboard-module"><p className="form-message form-message--error">{error}</p></div>}

      {!loading && !error && customers.length === 0 && (
        <div className="dashboard-module">
          <p>No customers found.</p>
        </div>
      )}

      {!loading && !error && customers.length > 0 && (
        <div className="customers-table">
          <table>
            <thead>
              <tr>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.customerId}>
                  <td>{customer.firstName}</td>
                  <td>{customer.lastName}</td>
                  <td>{customer.phone}</td>
                  <td>{customer.email || "-"}</td>
                  <td>{customer.address || "-"}</td>
                  <td>{new Date(customer.registrationDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge${customer.status ? " status-badge--active" : " status-badge--inactive"}`}>
                      {customer.status ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="action-button"
                      onClick={() => handleViewOrders(customer.customerId)}
                    >
                      View Orders
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
