import { useEffect, useState } from "react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import { useToast } from "../manager/components/ToastContext";
import "../manager/css/ManagerShared.css";

type Category = {
  categoryId: number;
  categoryName: string;
};

export default function AddProduct() {
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState({
    categoryId: "",
    sku: "",
    barcode: "",
    productName: "",
    description: "",
    sellingPrice: "",
    costPrice: "",
    taxable: false
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await api.get("/admin/categories/options");
      setCategories(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) => {

    const { name, value, type } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value
    });

  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {

    e.preventDefault();

    try {

      const response = await api.post(
        "/admin/products",
        form
      );

      if (response.data.success) {

        toast.show("Product registered successfully.");

        setForm({
          categoryId: "",
          sku: "",
          barcode: "",
          productName: "",
          description: "",
          sellingPrice: "",
          costPrice: "",
          taxable: false
        });

      }

    } catch (err: any) {

      toast.show(
        err?.response?.data?.message ||
        "Unable to register product.",
        "error"
      );

    }

  };

  return (
    <>
      <ManagerPageHeader
        title="Register Product"
        subtitle="Add a new product to the catalogue."
      />

      <div className="m-card">
        <form onSubmit={handleSubmit} className="m-form-grid">
          <div className="m-field">
            <label htmlFor="categoryId">Category</label>
            <select
              id="categoryId"
              name="categoryId"
              className="m-select-input"
              value={form.categoryId}
              onChange={handleChange}
              required
            >
              <option value="">
                Select Category
              </option>
              {
                categories.map(category => (
                  <option
                    key={category.categoryId}
                    value={category.categoryId}
                  >
                    {category.categoryName}
                  </option>
                ))
              }
            </select>
          </div>

          <div className="m-field">
            <label htmlFor="sku">SKU</label>
            <input
              id="sku"
              name="sku"
              className="m-input"
              value={form.sku}
              onChange={handleChange}
              placeholder="Enter SKU"
              required
            />
          </div>

          <div className="m-field">
            <label htmlFor="barcode">Barcode</label>
            <input
              id="barcode"
              name="barcode"
              className="m-input"
              value={form.barcode}
              onChange={handleChange}
              placeholder="Enter barcode"
            />
          </div>

          <div className="m-field">
            <label htmlFor="productName">Product Name</label>
            <input
              id="productName"
              name="productName"
              className="m-input"
              value={form.productName}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </div>

          <div className="m-field m-field--full">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              className="m-textarea"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter product description"
            />
          </div>

          <div className="m-field">
            <label htmlFor="sellingPrice">Selling Price</label>
            <input
              id="sellingPrice"
              type="number"
              step="0.01"
              name="sellingPrice"
              className="m-input"
              value={form.sellingPrice}
              onChange={handleChange}
              placeholder="0.00"
              required
            />
          </div>

          <div className="m-field">
            <label htmlFor="costPrice">Cost Price</label>
            <input
              id="costPrice"
              type="number"
              step="0.01"
              name="costPrice"
              className="m-input"
              value={form.costPrice}
              onChange={handleChange}
              placeholder="0.00"
              required
            />
          </div>

          <div className="m-field m-field--full">
            <label className="m-checkbox-row">
              <input
                type="checkbox"
                name="taxable"
                checked={form.taxable}
                onChange={handleChange}
              />
              Taxable Product
            </label>
          </div>

          <div className="m-field m-field--full" style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="submit"
              className="m-btn m-btn--primary"
            >
              Register Product
            </button>
          </div>
        </form>
      </div>
    </>
  );
}