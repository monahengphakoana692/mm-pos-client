import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Folder, FolderOpen, PlusCircle, ArrowLeft } from "lucide-react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import ManagerFilterBar from "../manager/components/ManagerFilterBar";
import "../manager/css/ManagerShared.css";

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

  const summary = [
    { label: "Total Categories", value: String(categories.length), icon: Folder },
    { label: "With Description", value: String(categories.filter(c => c.description).length), icon: FolderOpen },
    { label: "Without Description", value: String(categories.filter(c => !c.description).length), icon: PlusCircle }
  ];

  return (
    <>
      <ManagerPageHeader
        title="Categories"
        subtitle="Browse product categories."
        actions={
          <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={goBack}>
            <ArrowLeft size={16} />
            Add Category
          </button>
        }
      />

      <ManagerFilterBar
        search={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search categories..."
      />

      <div className="m-grid m-grid--3">
        {summary.map((card) => (
          <article className="m-stat-card" key={card.label}>
            <div className="m-stat-top">
              <span className="m-stat-label">{card.label}</span>
              <span className="m-stat-icon" style={{ backgroundColor: "#eff6ff", color: "#2563eb" }}>
                <card.icon size={20} />
              </span>
            </div>
            <div className="m-stat-value">{card.value}</div>
          </article>
        ))}
      </div>

      {loading && (
        <div className="m-loading">
          <span className="m-spinner" />
          <p>Loading categories...</p>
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
                  <th>Category ID</th>
                  <th>Category Name</th>
                  <th>Description</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.categoryId}>
                    <td className="m-cell-strong">#{category.categoryId}</td>
                    <td className="m-cell-strong">{category.categoryName}</td>
                    <td>{category.description || "-"}</td>
                    <td className="m-cell-muted">{formatDate(category.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!loading && filteredCategories.length === 0 && (
            <div className="m-empty-state">
              <p>{categories.length === 0 ? "No categories found. Start by creating your first category." : "No categories match your search."}</p>
            </div>
          )}
          <div className="m-table-footer">
            <span>{filteredCategories.length} categor{filteredCategories.length === 1 ? "y" : "ies"} shown</span>
          </div>
        </div>
      )}
    </>
  );
}