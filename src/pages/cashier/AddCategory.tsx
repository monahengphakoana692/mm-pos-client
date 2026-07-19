import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./css/AddCategory.css";

export default function AddCategory() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    categoryName: "",
    description: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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
    setMessage("");
    setError("");

    try {
      const response = await api.post("/admin/categories", formData);

      if (response.data.success) {
        setMessage("Category added successfully.");
        setFormData({
          categoryName: "",
          description: ""
        });
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        "Unable to add category."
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
    <div className="category-page">
      <div className="category-card">
        <div className="category-header">
          <div className="header-left">
            <h2>Add Category</h2>
            <p>Create a new product category.</p>
          </div>
          <button
            type="button"
            className="view-categories-btn"
            onClick={handleViewCategories}
          >
            View Categories
          </button>
        </div>

        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="category-form">
          <div className="form-group">
            <label>Category Name *</label>
            <input
              type="text"
              name="categoryName"
              value={formData.categoryName}
              onChange={handleChange}
              placeholder="Enter category name"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter category description"
              rows={4}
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
              Save Category
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}