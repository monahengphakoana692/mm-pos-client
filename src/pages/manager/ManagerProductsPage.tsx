import { useEffect, useMemo, useState } from "react";
import { Plus, Eye, Pencil, Trash2 } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { formatCurrency, buildInventoryItems, type Product, type Category } from "./mockData";
import { getProducts, createProduct, updateProduct, deleteProduct, getCategories } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerProducts.css";

type ProductForm = {
  name: string;
  sku: string;
  barcode: string;
  category: string;
  costPrice: string;
  sellingPrice: string;
  taxable: boolean;
  stock: string;
  minStock: string;
  status: "Active" | "Inactive";
};

const emptyForm: ProductForm = {
  name: "",
  sku: "",
  barcode: "",
  category: "",
  costPrice: "",
  sellingPrice: "",
  taxable: true,
  stock: "0",
  minStock: "5",
  status: "Active"
};

const numericId = (value: string): number => Number(value.replace(/\D/g, "")) || 0;

export default function ManagerProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [viewing, setViewing] = useState<Product | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [deleting, setDeleting] = useState<Product | null>(null);

  useEffect(() => {
    Promise.all([getProducts(), getCategories()])
      .then(([productData, categoryData]) => {
        setProducts(productData);
        setCategoriesList(categoryData);
      })
      .catch(() => setLoadError("Unable to load products. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const inventory = useMemo(() => buildInventoryItems(products), [products]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inventory.filter((product) => {
      if (query && !`${product.name} ${product.sku} ${product.barcode}`.toLowerCase().includes(query)) return false;
      if (categoryFilter !== "all" && product.category !== categoryFilter) return false;
      if (stockFilter !== "all" && product.stockStatus !== stockFilter) return false;
      return true;
    });
  }, [inventory, search, categoryFilter, stockFilter]);

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setStockFilter("all");
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, category: categoriesList[0]?.name ?? "Uncategorized" });
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name,
      sku: product.sku,
      barcode: product.barcode,
      category: product.category,
      costPrice: String(product.costPrice),
      sellingPrice: String(product.sellingPrice),
      taxable: product.taxable,
      stock: String(product.stock),
      minStock: String(product.minStock),
      status: product.status
    });
    setFormOpen(true);
  };

  const saveProduct = async () => {
    if (!form.name.trim() || !form.sku.trim()) {
      toast.show("Product name and SKU are required.", "error");
      return;
    }
    const sku = form.sku.trim();
    const duplicateSku = products.some(
      (product) => product.sku.toLowerCase() === sku.toLowerCase() && product.id !== editing?.id
    );
    if (duplicateSku) {
      toast.show(`SKU "${sku}" is already in use.`, "error");
      return;
    }
    const barcode = form.barcode.trim();
    if (barcode) {
      const duplicateBarcode = products.some(
        (product) => product.barcode.toLowerCase() === barcode.toLowerCase() && product.id !== editing?.id
      );
      if (duplicateBarcode) {
        toast.show(`Barcode "${barcode}" is already in use.`, "error");
        return;
      }
    }
    const categoryId = numericId(categoriesList.find((category) => category.name === form.category)?.id ?? "");
    setSaving(true);
    try {
      if (editing) {
        await updateProduct(editing.id, {
          categoryId,
          sku: form.sku.trim(),
          barcode: form.barcode.trim(),
          productName: form.name.trim(),
          sellingPrice: Number(form.sellingPrice) || 0,
          costPrice: Number(form.costPrice) || 0,
          taxable: form.taxable,
          status: form.status === "Active",
          stock: Number(form.stock) || 0,
          minStock: Number(form.minStock) || 0
        });
        toast.show(`Product ${form.name} updated.`);
      } else {
        await createProduct({
          categoryId,
          sku: form.sku.trim(),
          barcode: form.barcode.trim(),
          productName: form.name.trim(),
          sellingPrice: Number(form.sellingPrice) || 0,
          costPrice: Number(form.costPrice) || 0,
          taxable: form.taxable,
          initialStock: Number(form.stock) || 0
        });
        toast.show(`Product ${form.name} created.`);
      }
      setFormOpen(false);
      const [productData, categoryData] = await Promise.all([getProducts(), getCategories()]);
      setProducts(productData);
      setCategoriesList(categoryData);
    } catch {
      toast.show("Failed to save product. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await deleteProduct(deleting.id);
      toast.show(`Product ${deleting.name} deleted.`);
      setDeleting(null);
      const productData = await getProducts();
      setProducts(productData);
    } catch {
      toast.show("Failed to delete product. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ManagerPageHeader
        title="Products"
        subtitle="Manage the product catalogue, pricing and stock levels."
        actions={
          <button type="button" className="m-btn m-btn--primary" onClick={openAdd}>
            <Plus size={16} />
            Add Product
          </button>
        }
      />

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, SKU or barcode..."
        onReset={resetFilters}
      >
        <select className="m-select" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
          <option value="all">All categories</option>
          {categoriesList.map((category) => (
            <option key={category.id} value={category.name}>{category.name}</option>
          ))}
        </select>
        <select className="m-select" value={stockFilter} onChange={(event) => setStockFilter(event.target.value)}>
          <option value="all">All stock statuses</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </ManagerFilterBar>

      {loading && <div className="m-state">Loading products...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Barcode</th>
                <th>Category</th>
                <th>Cost Price</th>
                <th>Selling Price</th>
                <th>Taxable</th>
                <th>Stock</th>
                <th>Minimum Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            {!loading && (
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td className="m-cell-strong">{product.name}</td>
                    <td>{product.sku}</td>
                    <td className="m-cell-muted">{product.barcode}</td>
                    <td>{product.category}</td>
                    <td className="m-cell-money">{formatCurrency(product.costPrice)}</td>
                    <td className="m-cell-money">{formatCurrency(product.sellingPrice)}</td>
                    <td>{product.taxable ? "Yes" : "No"}</td>
                    <td>
                      <span className={product.stock === 0 ? "product-stock product-stock--empty" : product.stock <= product.minStock ? "product-stock product-stock--low" : "product-stock"}>{product.stock}</span>
                    </td>
                    <td>{product.minStock}</td>
                    <td><ManagerStatusBadge status={product.status} /></td>
                    <td className="m-table-actions">
                      <div className="product-actions">
                        <button type="button" className="m-icon-btn" title="View" onClick={() => setViewing(product)}>
                          <Eye size={16} />
                        </button>
                        <button type="button" className="m-icon-btn" title="Edit" onClick={() => openEdit(product)}>
                          <Pencil size={16} />
                        </button>
                        <button type="button" className="m-icon-btn m-icon-btn--danger" title="Delete" onClick={() => setDeleting(product)}>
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
        {!loading && filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No products found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{loading ? "Loading..." : `${filtered.length} product(s) shown`}</span>
        </div>
      </div>

      {viewing && (
        <ManagerModal
          title={`Product Details — ${viewing.name}`}
          onClose={() => setViewing(null)}
          footer={
            <button type="button" className="m-btn m-btn--primary" onClick={() => setViewing(null)}>Close</button>
          }
        >
          <div className="m-info-grid">
            <div className="m-info-item"><span>Product Name</span><strong>{viewing.name}</strong></div>
            <div className="m-info-item"><span>SKU</span><strong>{viewing.sku}</strong></div>
            <div className="m-info-item"><span>Barcode</span><strong>{viewing.barcode}</strong></div>
            <div className="m-info-item"><span>Category</span><strong>{viewing.category}</strong></div>
            <div className="m-info-item"><span>Cost Price</span><strong>{formatCurrency(viewing.costPrice)}</strong></div>
            <div className="m-info-item"><span>Selling Price</span><strong>{formatCurrency(viewing.sellingPrice)}</strong></div>
            <div className="m-info-item"><span>Taxable</span><strong>{viewing.taxable ? "Yes" : "No"}</strong></div>
            <div className="m-info-item"><span>Status</span><strong><ManagerStatusBadge status={viewing.status} /></strong></div>
            <div className="m-info-item"><span>Stock</span><strong>{viewing.stock}</strong></div>
            <div className="m-info-item"><span>Minimum Stock</span><strong>{viewing.minStock}</strong></div>
            <div className="m-info-item m-info-item--full"><span>Last Updated</span><strong>{viewing.lastUpdated}</strong></div>
          </div>
        </ManagerModal>
      )}

      {formOpen && (
        <ManagerModal
          title={editing ? `Edit Product — ${editing.sku}` : "Add Product"}
          onClose={() => setFormOpen(false)}
          size="lg"
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveProduct} disabled={saving}>
                {editing ? "Save Changes" : "Add Product"}
              </button>
            </>
          }
        >
          <div className="m-form-grid">
            <div className="m-field m-field--full">
              <label htmlFor="product-name">Product name</label>
              <input id="product-name" className="m-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Product name" />
            </div>
            <div className="m-field">
              <label htmlFor="product-sku">SKU</label>
              <input id="product-sku" className="m-input" value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} placeholder="SKU code" />
            </div>
            <div className="m-field">
              <label htmlFor="product-barcode">Barcode</label>
              <input id="product-barcode" className="m-input" value={form.barcode} onChange={(event) => setForm({ ...form, barcode: event.target.value })} placeholder="Barcode" />
            </div>
            <div className="m-field">
              <label htmlFor="product-category">Category</label>
              <select id="product-category" className="m-select-input" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                {categoriesList.map((category) => (
                  <option key={category.id} value={category.name}>{category.name}</option>
                ))}
              </select>
            </div>
            <div className="m-field">
              <label htmlFor="product-status">Status</label>
              <select id="product-status" className="m-select-input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as "Active" | "Inactive" })}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="m-field">
              <label htmlFor="product-cost">Cost price</label>
              <input id="product-cost" className="m-input" type="number" value={form.costPrice} onChange={(event) => setForm({ ...form, costPrice: event.target.value })} placeholder="0.00" />
            </div>
            <div className="m-field">
              <label htmlFor="product-price">Selling price</label>
              <input id="product-price" className="m-input" type="number" value={form.sellingPrice} onChange={(event) => setForm({ ...form, sellingPrice: event.target.value })} placeholder="0.00" />
            </div>
            <div className="m-field">
              <label htmlFor="product-stock">Current stock</label>
              <input id="product-stock" className="m-input" type="number" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} placeholder="0" />
            </div>
            <div className="m-field">
              <label htmlFor="product-minstock">Minimum stock</label>
              <input id="product-minstock" className="m-input" type="number" value={form.minStock} onChange={(event) => setForm({ ...form, minStock: event.target.value })} placeholder="5" />
            </div>
            <label className="m-checkbox-row m-field--full">
              <input type="checkbox" checked={form.taxable} onChange={(event) => setForm({ ...form, taxable: event.target.checked })} />
              This product is taxable
            </label>
          </div>
        </ManagerModal>
      )}

      {deleting && (
        <ManagerModal
          title="Delete Product"
          onClose={() => setDeleting(null)}
          size="sm"
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="m-btn m-btn--danger" onClick={confirmDelete}>Delete Product</button>
            </>
          }
        >
          <p style={{ color: "#475569", lineHeight: 1.6 }}>
            Are you sure you want to delete <strong>{deleting.name}</strong> ({deleting.sku})? This action cannot be undone.
          </p>
        </ManagerModal>
      )}
    </>
  );
}
