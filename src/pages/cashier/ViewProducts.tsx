import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Boxes, Package, PackageX, AlertTriangle, PlusCircle, RefreshCw } from "lucide-react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import ManagerFilterBar from "../manager/components/ManagerFilterBar";
import "../manager/css/ManagerShared.css";

type Product = {
  productId: number;
  sku: string;
  barcode: string | null;
  productName: string;
  description: string | null;
  sellingPrice: number | string;
  taxable: boolean;
  image: string | null;
  status: boolean;
  createdAt: string;
  category?: {
    categoryId: number;
    categoryName: string;
    description: string | null;
  } | null;
  inventory?: {
    inventoryId: number;
    quantityAvailable: number;
    reorderLevel: number;
    reorderQuantity: number;
  } | null;
};

type StockStatus = "in" | "low" | "out" | "inactive";

export default function ViewProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/admin/models/products");

      if (response.data.success) {
        setProducts(response.data.data);
      } else {
        setError("Failed to load products.");
      }
    } catch (err: any) {
      console.error("Load products error:", err);
      setError(err?.response?.data?.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigate("/cashier/add-product");
  };

  const formatCurrency = (amount: number | string): string => {
    const num = typeof amount === "string" ? parseFloat(amount) : Number(amount);
    if (isNaN(num)) return "M0.00";
    return `M${num.toFixed(2)}`;
  };

  const getStock = (product: Product): number =>
    product.inventory?.quantityAvailable ?? 0;

  const getStockStatus = (product: Product): StockStatus => {
    if (!product.status) return "inactive";
    const qty = getStock(product);
    if (qty <= 0) return "out";
    if (qty <= (product.inventory?.reorderLevel ?? 5)) return "low";
    return "in";
  };

  const stockLabel: Record<StockStatus, string> = {
    in: "In Stock",
    low: "Low Stock",
    out: "Out of Stock",
    inactive: "Inactive"
  };

  const stockTone: Record<StockStatus, { backgroundColor: string; color: string }> = {
    in: { backgroundColor: "#dcfce7", color: "#166534" },
    low: { backgroundColor: "#fef3c7", color: "#92400e" },
    out: { backgroundColor: "#fee2e2", color: "#991b1b" },
    inactive: { backgroundColor: "#e2e8f0", color: "#475569" }
  };

  const filteredProducts = products.filter((product) => {
    const search = searchTerm.trim().toLowerCase();
    if (!search) return true;
    const categoryName = product.category?.categoryName?.toLowerCase() || "";
    return (
      product.productName.toLowerCase().includes(search) ||
      (product.sku || "").toLowerCase().includes(search) ||
      (product.barcode || "").toLowerCase().includes(search) ||
      categoryName.includes(search)
    );
  });

  const inStockCount = products.filter((p) => getStockStatus(p) === "in").length;
  const lowStockCount = products.filter((p) => getStockStatus(p) === "low").length;
  const outOfStockCount = products.filter((p) => getStockStatus(p) === "out").length;

  const summary = [
    { label: "Total Products", value: String(products.length), icon: Boxes },
    { label: "In Stock", value: String(inStockCount), icon: Package },
    { label: "Low Stock", value: String(lowStockCount), icon: AlertTriangle },
    { label: "Out of Stock", value: String(outOfStockCount), icon: PackageX }
  ];

  return (
    <>
      <ManagerPageHeader
        title="Products"
        subtitle="Browse all products in the catalogue."
        actions={
          <>
            <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={goBack}>
              <PlusCircle size={16} />
              Add Product
            </button>
            <button type="button" className="m-btn m-btn--ghost m-btn--sm" onClick={loadProducts}>
              <RefreshCw size={16} />
              Refresh
            </button>
          </>
        }
      />

      <ManagerFilterBar
        search={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by product name, SKU, barcode or category..."
      />

      {!loading && products.length > 0 && (
        <div className="m-grid m-grid--4">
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
      )}

      {loading && (
        <div className="m-loading">
          <span className="m-spinner" />
          <p>Loading products...</p>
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
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Available</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const status = getStockStatus(product);
                  const tone = stockTone[status];
                  return (
                    <tr key={product.productId}>
                      <td>
                        <div className="m-user-cell">
                          <span className="m-avatar">{product.productName.charAt(0).toUpperCase()}</span>
                          <div>
                            <span className="m-user-cell-name">{product.productName}</span>
                            <div className="m-cell-muted">{product.description || "No description"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="m-cell-strong">{product.sku}</td>
                      <td>{product.category?.categoryName || "-"}</td>
                      <td className="m-cell-money">{formatCurrency(product.sellingPrice)}</td>
                      <td className="m-cell-strong">{getStock(product)}</td>
                      <td>
                        <span
                          className="m-badge"
                          style={{ backgroundColor: tone.backgroundColor, color: tone.color }}
                        >
                          {stockLabel[status]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredProducts.length === 0 && (
            <div className="m-empty-state">
              <p>{products.length === 0 ? "No products found. Start by adding your first product." : "No products match your search."}</p>
            </div>
          )}
          <div className="m-table-footer">
            <span>{filteredProducts.length} product{filteredProducts.length === 1 ? "" : "s"} shown</span>
          </div>
        </div>
      )}
    </>
  );
}
