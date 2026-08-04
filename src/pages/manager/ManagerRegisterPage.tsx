import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import api from "../../services/api";
import "./manager.css";

type RoleOption = {
  roleId: number;
  roleName: string;
  description?: string | null;
};

type StatusOption = {
  value: string;
  label: string;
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

export default function ManagerRegisterPage() {
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [statusOptions, setStatusOptions] = useState<StatusOption[]>([]);
  const [formData, setFormData] = useState<UserFormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await api.get("/admin/models/roles");
        if (response.data.success) {
          setRoles(response.data.data || []);
        }
      } catch {
        setRoles([]);
      }
    };

    const fetchStatuses = async () => {
      try {
        const response = await api.get("/admin/user-status-options");
        if (response.data.success) {
          setStatusOptions(response.data.data || []);
        }
      } catch {
        setStatusOptions([]);
      }
    };

    fetchRoles();
    fetchStatuses();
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
      const response = await api.post("/admin/users", {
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
              {statusOptions.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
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
  );
}
