import { useState } from "react";
import "./css/CustomerRegistration.css";

export default function CustomerRegistration() {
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
      alert(result.message || "Failed to register customer.");
      console.error(result);
      return;
    }

    alert(result.message);

    setFormData({
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      address: "",
    });

  } catch (error) {
    console.error(error);
    alert("Unable to connect to the server.");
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
    <div className="cashier-page">
      <div className="cashier-card">
        <div className="cashier-card-header">
          <h2>Customer Registration</h2>
          <p>Register a new customer into the POS system.</p>
        </div>

        <form onSubmit={handleSave} className="customer-form">

          <div className="form-row">
            <div className="form-group">
              <label>First Name *</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Enter first name"
                required
              />
            </div>

            <div className="form-group">
              <label>Last Name *</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Enter last name"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="58001234"
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="customer@email.com"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              name="address"
              rows={4}
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter customer address"
            />
          </div>

          <div className="form-buttons">
            <button
              type="button"
              className="secondary-btn"
              onClick={handleClear}
            >
              Clear
            </button>

            <button
              type="submit"
              className="primary-btn"
            >
              Save Customer
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}