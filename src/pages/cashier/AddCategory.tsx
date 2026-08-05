import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderOpen } from "lucide-react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import { useToast } from "../manager/components/ToastContext";
import "../manager/css/ManagerShared.css";

export default function AddCategory() {
  const navigate = useNavigate();
  const toast = useToast();

  const [formData, setFormData] = useState({
    categoryName: "",
    description: ""
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await api.post("/admin/categories", formData);

      if (response.data.success) {
        toast.show("Category added successfully.");
        setFormData({
          categoryName: "",
          description: ""
        });
      }
    } catch (err: any) {
      toast.show(
        err?.response?.data?.message || "Unable to add category.",
        "error"
      );
    }
  };

  const handleClear = () => {
    setFormData({
      categoryName: "",
      description: ""
    });
  };

  const handleViewCategories = () => {
    navigate("/cashier/view-categories");
  };

  return (
    <>
      <ManagerPageHeader
        title="Add Category"
        subtitle="Create a new product category."
        actions={
          <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={handleViewCategories}>
            <FolderOpen size={16} />
            View Categories
          </button>
        }
      />

      <div className="m-card">
        <form onSubmit={handleSubmit} className="m-form-grid">
          <div className="m-field m-field--full">
            <label htmlFor="categoryName">Category Name *</label>
            <input
              id="categoryName"
              type="text"
              name="categoryName"
              className="m-input"
              value={formData.categoryName}
              onChange={handleChange}
              placeholder="Enter category name"
              required
            />
          </div>

          <div className="m-field m-field--full">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              className="m-textarea"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter category description"
              rows={4}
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
              Save Category
            </button>
          </div>
        </form>
      </div>
    </>
  );
}