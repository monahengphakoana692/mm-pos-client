import { useEffect, useState } from "react";
import api from "../../services/api";
import "./css/AddProduct.css";

type Category = {
  categoryId: number;
  categoryName: string;
};

export default function AddProduct() {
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

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

    const { name, value, checked, type } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });

  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {

    e.preventDefault();

    setMessage("");
    setError("");

    try {

      const response = await api.post(
        "/admin/products",
        form
      );

      if (response.data.success) {

        setMessage("Product registered successfully.");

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

      setError(
        err?.response?.data?.message ||
        "Unable to register product."
      );

    }

  };

  return (

<div className="product-page">

<div className="product-card">

<h2>Register Product</h2>

{message && (
<p className="success-message">
{message}
</p>
)}

{error && (
<p className="error-message">
{error}
</p>
)}

<form
className="product-form"
onSubmit={handleSubmit}
>

<div className="form-group">

<label>Category</label>

<select
name="categoryId"
value={form.categoryId}
onChange={handleChange}
required
>

<option value="">
Select Category
</option>

{
categories.map(category=>(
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

<div className="form-group">

<label>SKU</label>

<input
name="sku"
value={form.sku}
onChange={handleChange}
required
/>

</div>

<div className="form-group">

<label>Barcode</label>

<input
name="barcode"
value={form.barcode}
onChange={handleChange}
/>

</div>

<div className="form-group">

<label>Product Name</label>

<input
name="productName"
value={form.productName}
onChange={handleChange}
required
/>

</div>

<div className="form-group full-width">

<label>Description</label>

<textarea
name="description"
value={form.description}
onChange={handleChange}
/>

</div>

<div className="form-group">

<label>Selling Price</label>

<input
type="number"
step="0.01"
name="sellingPrice"
value={form.sellingPrice}
onChange={handleChange}
required
/>

</div>

<div className="form-group">

<label>Cost Price</label>

<input
type="number"
step="0.01"
name="costPrice"
value={form.costPrice}
onChange={handleChange}
required
/>

</div>

<div className="checkbox-group full-width">

<label>

<input
type="checkbox"
name="taxable"
checked={form.taxable}
onChange={handleChange}
/>

Taxable Product

</label>

</div>

<div className="button-area">

<button
type="submit"
className="primary-btn"
>

Register Product

</button>

</div>

</form>

</div>

</div>

  );

}