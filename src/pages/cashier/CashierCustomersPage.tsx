import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye } from "lucide-react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import ManagerFilterBar from "../manager/components/ManagerFilterBar";
import ManagerStatusBadge from "../manager/components/ManagerStatusBadge";
import "../manager/css/ManagerShared.css";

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
  const [search, setSearch] = useState("");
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

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter((customer) =>
      `${customer.firstName} ${customer.lastName} ${customer.phone} ${customer.email ?? ""}`
        .toLowerCase()
        .includes(query)
    );
  }, [customers, search]);

  const handleViewProfile = (customerId: number) => {
    navigate(`/cashier/customer/${customerId}/profile`);
  };

  return (
    <>
      <ManagerPageHeader title="Customer Directory" subtitle="Browse registered customers and open their profiles." />

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, phone or email..."
      />

      {loading && (
        <div className="m-loading">
          <span className="m-spinner" />
          <p>Loading customers...</p>
        </div>
      )}
      {error && (
        <div className="m-empty-state">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="m-table-wrap">
          <div className="m-table-scroll">
            <table className="m-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Registration Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => (
                  <tr key={customer.customerId}>
                    <td>
                      <div className="m-user-cell">
                        <span className="m-avatar">
                          {(customer.firstName.charAt(0) + customer.lastName.charAt(0)).toUpperCase()}
                        </span>
                        <span className="m-user-cell-name">
                          {customer.firstName} {customer.lastName}
                        </span>
                      </div>
                    </td>
                    <td>{customer.phone}</td>
                    <td className="m-cell-muted">{customer.email || "-"}</td>
                    <td>{customer.address || "-"}</td>
                    <td className="m-cell-muted">{new Date(customer.registrationDate).toLocaleDateString()}</td>
                    <td>
                      <ManagerStatusBadge status={customer.status ? "Active" : "Inactive"} />
                    </td>
                    <td className="m-table-actions">
                      <button
                        type="button"
                        className="m-icon-btn"
                        title="View Profile"
                        aria-label={`View profile for ${customer.firstName} ${customer.lastName}`}
                        onClick={() => handleViewProfile(customer.customerId)}
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!loading && filtered.length === 0 && (
            <div className="m-empty-state">
              <p>No customers found matching your search.</p>
            </div>
          )}
          <div className="m-table-footer">
            <span>{filtered.length} customer(s) shown</span>
          </div>
        </div>
      )}
    </>
  );
}