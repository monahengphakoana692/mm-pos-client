import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Folder } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { type Category } from "./mockData";
import { getCategories, createCategory, updateCategory, deleteCategory } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerCategories.css";

type CategoryForm = {
  name: string;
  description: string;
};

const emptyForm: CategoryForm = { name: "", description: "" };

export default function ManagerCategoriesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [deleting, setDeleting] = useState<Category | null>(null);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setLoadError("Unable to load categories. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({ name: category.name, description: category.description });
    setFormOpen(true);
  };

  const saveCategory = async () => {
    if (!form.name.trim()) {
      toast.show("Category name is required.", "error");
      return;
    }
    const name = form.name.trim();
    const duplicate = categories.some(
      (category) => category.name.toLowerCase() === name.toLowerCase() && category.id !== editing?.id
    );
    if (duplicate) {
      toast.show(`A category named "${name}" already exists.`, "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing.id, { categoryName: name, description: form.description.trim() });
        toast.show(`Category ${form.name} updated.`);
      } else {
        await createCategory({ categoryName: name, description: form.description.trim() });
        toast.show(`Category ${form.name} created.`);
      }
      setFormOpen(false);
      const data = await getCategories();
      setCategories(data);
    } catch {
      toast.show("Failed to save category. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await deleteCategory(deleting.id);
      toast.show(`Category ${deleting.name} deleted.`);
      setDeleting(null);
      const data = await getCategories();
      setCategories(data);
    } catch {
      toast.show("Failed to delete category. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ManagerPageHeader
        title="Categories"
        subtitle="Organise products into categories for easier management."
        actions={
          <button type="button" className="m-btn m-btn--primary" onClick={openAdd}>
            <Plus size={16} />
            Add Category
          </button>
        }
      />

      {loading && <div className="m-state">Loading categories...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Category Name</th>
                <th>Description</th>
                <th>Number of Products</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            {!loading && (
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <div className="m-user-cell">
                        <span className="m-avatar category-avatar"><Folder size={15} /></span>
                        <span className="m-user-cell-name">{category.name}</span>
                      </div>
                    </td>
                    <td>{category.description}</td>
                    <td>{category.productCount}</td>
                    <td><ManagerStatusBadge status={category.status} /></td>
                    <td className="m-table-actions">
                      <div className="category-actions">
                        <button type="button" className="m-icon-btn" title="Edit" onClick={() => openEdit(category)}>
                          <Pencil size={16} />
                        </button>
                        <button type="button" className="m-icon-btn m-icon-btn--danger" title="Delete" onClick={() => setDeleting(category)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
        {!loading && categories.length === 0 && (
          <div className="m-empty-state">
            <p>No categories found. Add your first category to get started.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{loading ? "Loading..." : `${categories.length} categor(ies) shown`}</span>
        </div>
      </div>

      {formOpen && (
        <ManagerModal
          title={editing ? `Edit Category — ${editing.id}` : "Add Category"}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveCategory} disabled={saving}>
                {editing ? "Save Changes" : "Add Category"}
              </button>
            </>
          }
        >
          <div className="m-form-grid">
            <div className="m-field m-field--full">
              <label htmlFor="category-name">Category name</label>
              <input id="category-name" className="m-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Category name" />
            </div>
            <div className="m-field m-field--full">
              <label htmlFor="category-description">Description</label>
              <textarea id="category-description" className="m-textarea" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Short description" />
            </div>
          </div>
        </ManagerModal>
      )}

      {deleting && (
        <ManagerModal
          title="Delete Category"
          onClose={() => setDeleting(null)}
          size="sm"
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="m-btn m-btn--danger" onClick={confirmDelete}>Delete Category</button>
            </>
          }
        >
          <p style={{ color: "#475569", lineHeight: 1.6 }}>
            Are you sure you want to delete the category <strong>{deleting.name}</strong>? Products in this category may need to be reassigned.
          </p>
        </ManagerModal>
      )}
    </>
  );
}
