import { useEffect, useState } from "react";
import api from "../services/api";
import DashboardLayout from "../layouts/DashboardLayout";
import "../layouts/Dashboard.css";

const adminModels = [
  "users",
  "roles",
  "customers",
  "categories",
  "products",
  "inventory",
  "stockMovements",
  "sales",
  "saleItems",
  "laybys",
  "laybyItems",
  "payments",
  "expenses"
];

export default function AdminDashboard() {
  const [activeModel, setActiveModel] = useState("users");
  const [items, setItems] = useState<any[]>([]);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchModel(activeModel);
  }, [activeModel]);

  const fetchModel = async (model: string) => {
    setMessage("");
    try {
      const response = await api.get(`/admin/models/${model}`);
      if (response.data.success) {
        setItems(response.data.data);
        setSelectedItem(null);
        setFormData({});
      }
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "Unable to load admin data.");
      setItems([]);
      setSelectedItem(null);
      setFormData({});
    }
  };

  const handleSelect = (item: any) => {
    setSelectedItem(item);
    setFormData(item);
  };

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!selectedItem) {
      const response = await api.post(`/admin/models/${activeModel}`, formData);
      setMessage(response.data.success ? "Record created." : "Failed to create record.");
    } else {
      const response = await api.put(`/admin/models/${activeModel}/${selectedItem[Object.keys(selectedItem)[0]]}`, formData);
      setMessage(response.data.success ? "Record updated." : "Failed to update record.");
    }
    fetchModel(activeModel);
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    const response = await api.delete(`/admin/models/${activeModel}/${selectedItem[Object.keys(selectedItem)[0]]}`);
    setMessage(response.data.success ? "Record deleted." : "Failed to delete record.");
    fetchModel(activeModel);
  };

  const modelFields = selectedItem ? Object.keys(selectedItem) : items[0] ? Object.keys(items[0]) : [];

  return (
    <DashboardLayout
      roleName="Admin Debug Console"
      active="admin"
      sidebarSection={
        <>
          <h4>Admin Modules</h4>
          {adminModels.map((model) => (
            <button
              key={model}
              className={model === activeModel ? "sidebar-extra-button active" : "sidebar-extra-button"}
              onClick={() => setActiveModel(model)}
            >
              {model}
            </button>
          ))}
        </>
      }
    >
      <div className="dashboard-module dashboard-module--wide">
        <h3>Admin Database Explorer</h3>
        <p>Browse and manage all models in the database. Select a table to view records and perform CRUD operations.</p>

        <div className="admin-controls">
          <div className="admin-model-list">
            {adminModels.map((model) => (
              <button key={model} className={model === activeModel ? "admin-model-button active" : "admin-model-button"} onClick={() => setActiveModel(model)}>
                {model}
              </button>
            ))}
          </div>

          <div className="admin-list-panel">
            <h4>{activeModel}</h4>
            <div className="admin-list-items">
              {items.slice(0, 20).map((item) => (
                <button key={item[Object.keys(item)[0]]} className={selectedItem === item ? "admin-list-item selected" : "admin-list-item"} onClick={() => handleSelect(item)}>
                  {Object.values(item).slice(0, 3).join(" • ")}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-form-panel">
            <h4>{selectedItem ? "Edit Record" : "New Record"}</h4>
            <div className="admin-form-fields">
              {modelFields.map((field) => (
                <label key={field} className="admin-form-field">
                  <span>{field}</span>
                  <input
                    value={formData[field] ?? ""}
                    onChange={(e) => handleChange(field, e.target.value)}
                  />
                </label>
              ))}
            </div>
            <div className="admin-form-actions">
              <button onClick={handleSave}>Save</button>
              {selectedItem && <button className="danger" onClick={handleDelete}>Delete</button>}
            </div>
            {message && <div className="admin-message">{message}</div>}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
