import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./css/ViewCategories.css";

type Category = {
  categoryId: number;
  categoryName: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export default function ViewCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/admin/categories/options");
      
      if (response.data.success) {
        setCategories(response.data.data);
      } else {
        setError("Failed to load categories.");
      }
    } catch (err: any) {
      console.error("Load categories error:", err);
      setError(err?.response?.data?.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigate("/cashier/add-category");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Filter categories based on search
  const filteredCategories = categories.filter(category =>
    category.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (category.description && category.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="view-categories-page">
      <div className="view-categories-container">
        <div className="view-header">
          <div className="header-left">
            <button className="back-btn" onClick={goBack}>
              ← Back
            </button>
            <h2>Categories</h2>
          </div>
          <div className="header-right">
            <button className="refresh-btn" onClick={loadCategories}>
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="search-section">
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-count">
            {filteredCategories.length} categories found
          </span>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading-state">
            <p>Loading categories...</p>
          </div>
        ) : (
          <div className="categories-grid">
            {filteredCategories.length > 0 ? (
              filteredCategories.map((category) => (
                <div key={category.categoryId} className="category-card">
                  <div className="category-card-header">
                    <h3>{category.categoryName}</h3>
                    <span className="category-id">#{category.categoryId}</span>
                  </div>
                  {category.description && (
                    <p className="category-description">{category.description}</p>
                  )}
                  <div className="category-meta">
                    <span>Created: {formatDate(category.createdAt)}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>No categories found.</p>
                <p className="empty-subtext">
                  {categories.length === 0
                    ? "Start by creating your first category."
                    : "No categories match your search."}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Summary Stats */}
        {!loading && categories.length > 0 && (
          <div className="summary-stats">
            <div className="stat-item">
              <span className="stat-label">Total Categories:</span>
              <span className="stat-value">{categories.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">With Description:</span>
              <span className="stat-value">
                {categories.filter(c => c.description).length}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}