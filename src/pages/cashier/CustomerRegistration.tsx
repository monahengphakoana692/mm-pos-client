import { useState } from "react";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import { useToast } from "../manager/components/ToastContext";
import "../manager/css/ManagerShared.css";

export default function CustomerRegistration() {
  const toast = useToast();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    address: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

const handleSave = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const response = await fetch(
      "http://localhost:5000/api/v1/admin/customers",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      toast.show(result.message || "Failed to register customer.", "error");
      console.error(result);
      return;
    }

    toast.show(result.message || "Customer registered successfully.");

    setFormData({
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      address: "",
    });

  } catch (error) {
    console.error(error);
    toast.show("Unable to connect to the server.", "error");
  }
};
  const handleClear = () => {
    setFormData({
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      address: "",
    });
  };

  return (
    <>
      <ManagerPageHeader
        title="Register Customer"
        subtitle="Register a new customer into the POS system."
      />

      <div className="m-card">
        <form onSubmit={handleSave} className="m-form-grid">
          <div className="m-field">
            <label htmlFor="firstName">First Name *</label>
            <input
              id="firstName"
              type="text"
              name="firstName"
              className="m-input"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Enter first name"
              required
            />
          </div>

          <div className="m-field">
            <label htmlFor="lastName">Last Name *</label>
            <input
              id="lastName"
              type="text"
              name="lastName"
              className="m-input"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Enter last name"
              required
            />
          </div>

          <div className="m-field">
            <label htmlFor="phone">Phone Number *</label>
            <input
              id="phone"
              type="tel"
              name="phone"
              className="m-input"
              value={formData.phone}
              onChange={handleChange}
              placeholder="58001234"
              required
            />
          </div>

          <div className="m-field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              name="email"
              className="m-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="customer@email.com"
            />
          </div>

          <div className="m-field m-field--full">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              name="address"
              className="m-textarea"
              rows={4}
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter customer address"
            />
          </div>

          <div className="m-field m-field--full" style={{ display: "flex", gap: "0.6rem", justifyContent: "flex-end" }}>
            <button
              type="button"
              className="m-btn m-btn--outline"
              onClick={handleClear}
            >
              Clear
            </button>

            <button
              type="submit"
              className="m-btn m-btn--primary"
            >
              Save Customer
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
