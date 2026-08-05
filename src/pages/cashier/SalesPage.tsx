import { useEffect, useMemo, useState } from "react";
import { Search, X, ShoppingCart } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import { useToast } from "../manager/components/ToastContext";
import "../manager/css/ManagerShared.css";

type Product = {
    productId: number;
    productName: string;
    sku: string;
    barcode?: string;
    sellingPrice: number;
    taxable: boolean;
    category?: {
        categoryName: string;
    };
    inventory?: {
        quantityAvailable: number;
    };
};

type Customer = {
    customerId: number;
    firstName: string;
    lastName: string;
};

type CartItem = {
    productId: number;
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    total: number;
};

export default function SalesPage() {
    const { user } = useAuth();
    const toast = useToast();

    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [search, setSearch] = useState("");
    const [customerId, setCustomerId] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [amountPaid, setAmountPaid] = useState(0);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        loadProducts();
        loadCustomers();
    }, []);

    const loadProducts = async () => {
        try {
            const response = await api.get("/admin/models/products");
            setProducts(response.data.data);
        } catch (err) {
            console.log(err);
        }
    };

    const loadCustomers = async () => {
        try {
            const response = await api.get("/admin/customers");
            setCustomers(response.data.data);
        } catch (err) {
            console.log(err);
        }
    };

    const filteredProducts = products.filter(product => {
        const keyword = search.toLowerCase();
        return (
            product.productName.toLowerCase().includes(keyword) ||
            product.sku.toLowerCase().includes(keyword) ||
            product.barcode?.toLowerCase().includes(keyword)
        );
    });

    // ADD PRODUCT TO CART
    const selectProduct = (product: Product) => {
        // Check if product is in stock
        if ((product.inventory?.quantityAvailable ?? 0) <= 0) {
            setError("Product is out of stock.");
            return;
        }

        setCart(prev => {
            const exists = prev.find(
                item => item.productId === product.productId
            );

            if (exists) {
                return prev.map(item => {
                    if (item.productId !== product.productId)
                        return item;

                    const qty = item.quantity + 1;
                    return {
                        ...item,
                        quantity: qty,
                        total: (qty * item.unitPrice) - item.discount
                    };
                });
            }

            return [
                ...prev,
                {
                    productId: product.productId,
                    productName: product.productName,
                    sku: product.sku,
                    quantity: 1,
                    unitPrice: Number(product.sellingPrice),
                    discount: 0,
                    total: Number(product.sellingPrice)
                }
            ];
        });

        setSearch("");
        setError("");
    };

    const updateQuantity = (index: number, value: number) => {
        // Prevent negative or zero quantities
        const newQuantity = Math.max(1, value);
        const updated = [...cart];
        updated[index].quantity = newQuantity;
        updated[index].total =
            (newQuantity * updated[index].unitPrice) - updated[index].discount;
        setCart(updated);
    };

    const updateDiscount = (index: number, value: number) => {
        const updated = [...cart];
        updated[index].discount = Math.max(0, value);
        updated[index].total =
            (updated[index].quantity * updated[index].unitPrice) - value;
        setCart(updated);
    };

    const removeItem = (index: number) => {
        setCart(cart.filter((_, i) => i !== index));
    };

    const subtotal = useMemo(() => {
        return cart.reduce((sum, item) => sum + item.total, 0);
    }, [cart]);

    const change = amountPaid - subtotal;

    const notifyError = (message: string) => toast.show(message, "error");

    // COMPLETE SALE
    const completeSale = async () => {
        setError("");

        // Check if user is logged in
        if (!user) {
            notifyError("You are not logged in.");
            return;
        }

        if (cart.length === 0) {
            notifyError("Cart is empty.");
            return;
        }

        if (amountPaid < subtotal) {
            notifyError("Insufficient payment.");
            return;
        }

        try {
            const saleData = {
                customerId: customerId === "" ? null : Number(customerId),
                userId: user.userId, // Now sending the logged-in user's ID
                paymentMethod,
                amountPaid,
                items: cart.map(item => ({
                    productId: item.productId,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    discount: item.discount,
                    total: item.total
                }))
            };

            console.log("Sending Sale:", saleData);

            const response = await api.post("/admin/sales", saleData);

            if (response.data.success) {
                toast.show("Sale completed successfully.");
                setCart([]);
                setAmountPaid(0);
                setCustomerId("");
                // Reload products to update inventory
                loadProducts();
            }
        } catch (err: any) {
            console.error(err);
            notifyError(
                err.response?.data?.message ??
                "Unable to complete sale."
            );
        }
    };

    const formatCurrency = (amount: any): string => {
        const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
        if (isNaN(numAmount) || numAmount === null || numAmount === undefined) {
            return 'M0.00';
        }
        return `M${numAmount.toFixed(2)}`;
    };

    return (
        <>
            <ManagerPageHeader
                title="Sales Transaction"
                subtitle={user ? `Cashier: ${user.firstName} ${user.lastName}` : "Process a new sale at the register."}
            />

            {/* Product Search */}
            <div className="m-card">
                <h3 className="m-card-header">Add Products</h3>
                <div className="m-field">
                    <label htmlFor="productSearch">Search Product</label>
                    <div className="m-search" style={{ background: "#ffffff", gap: "0.5rem" }}>
                        <Search size={16} />
                        <input
                            id="productSearch"
                            placeholder="Search Product Name, SKU or Barcode"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                {search && (
                    <div style={{ display: "grid", gap: "0.5rem", marginTop: "0.75rem" }}>
                        {filteredProducts.map(product => (
                            <button
                                key={product.productId}
                                type="button"
                                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", textAlign: "left", padding: "0.6rem 0.75rem", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", cursor: "pointer", gap: "0.5rem" }}
                                onClick={() => selectProduct(product)}
                            >
                                <div>
                                    <strong className="m-user-cell-name">{product.productName}</strong>
                                    <span className="m-cell-muted"> SKU: {product.sku}</span>
                                </div>
                                <span className={((product.inventory?.quantityAvailable ?? 0) <= 0) ? "m-badge m-badge--danger" : "m-cell-muted"}>
                                    Stock: {product.inventory?.quantityAvailable ?? 0}
                                    {(product.inventory?.quantityAvailable ?? 0) <= 0 && " - OUT OF STOCK"}
                                </span>
                            </button>
                        ))}
                        {filteredProducts.length === 0 && (
                            <div className="m-empty-state"><p>No products found</p></div>
                        )}
                    </div>
                )}
            </div>

            {/* Shopping Cart */}
            <div className="m-table-wrap">
                <div className="m-table-scroll">
                    <table className="m-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Discount</th>
                                <th>Total</th>
                                <th>Remove</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cart.map((item, index) => (
                                <tr key={index}>
                                    <td className="m-cell-strong">
                                        {item.productName}
                                        <div className="m-cell-muted">{item.sku}</div>
                                    </td>
                                    <td>
                                        <input
                                            className="m-input"
                                            style={{ width: "80px" }}
                                            type="number"
                                            min="1"
                                            value={item.quantity}
                                            onChange={e =>
                                                updateQuantity(index, Number(e.target.value))
                                            }
                                        />
                                    </td>
                                    <td className="m-cell-money">{formatCurrency(item.unitPrice)}</td>
                                    <td>
                                        <input
                                            className="m-input"
                                            style={{ width: "80px" }}
                                            type="number"
                                            min="0"
                                            value={item.discount}
                                            onChange={e =>
                                                updateDiscount(index, Number(e.target.value))
                                            }
                                        />
                                    </td>
                                    <td className="m-cell-money">{formatCurrency(item.total)}</td>
                                    <td className="m-table-actions">
                                        <button
                                            type="button"
                                            className="m-icon-btn m-icon-btn--danger"
                                            onClick={() => removeItem(index)}
                                            aria-label={`Remove ${item.productName}`}
                                        >
                                            <X size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {cart.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="m-empty-state"><p>Cart is empty</p></td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {error && (
                    <div className="m-table-footer">
                        <p className="m-cell-muted" style={{ color: "#dc2626" }}>{error}</p>
                    </div>
                )}
            </div>

            {/* Payment + Totals */}
            <div className="m-card">
                <h3 className="m-card-header">Payment Details</h3>
                <div className="m-form-grid">
                    <div className="m-field">
                        <label htmlFor="customer">Customer</label>
                        <select
                            id="customer"
                            className="m-select-input"
                            value={customerId}
                            onChange={e => setCustomerId(e.target.value)}
                        >
                            <option value="">Walk In Customer</option>
                            {customers.map(customer => (
                                <option
                                    key={customer.customerId}
                                    value={customer.customerId}
                                >
                                    {customer.firstName} {customer.lastName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="m-field">
                        <label htmlFor="paymentMethod">Payment Method</label>
                        <select
                            id="paymentMethod"
                            className="m-select-input"
                            value={paymentMethod}
                            onChange={e => setPaymentMethod(e.target.value)}
                        >
                            <option value="CASH">Cash</option>
                            <option value="CARD">Card</option>
                            <option value="MOBILE_MONEY">Mobile Money</option>
                        </select>
                    </div>

                    <div className="m-field">
                        <label htmlFor="amountPaid">Amount Paid</label>
                        <input
                            id="amountPaid"
                            className="m-input"
                            type="number"
                            min="0"
                            value={amountPaid}
                            onChange={e =>
                                setAmountPaid(Number(e.target.value))
                            }
                        />
                    </div>
                </div>

                <div className="m-detail-rows" style={{ marginTop: "1rem" }}>
                    <div className="m-detail-row"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                    <div className="m-detail-row"><span>Change</span><span>{formatCurrency(change)}</span></div>
                </div>

                <button
                    type="button"
                    className="m-btn m-btn--primary"
                    style={{ marginTop: "1rem", width: "100%" }}
                    onClick={completeSale}
                    disabled={cart.length === 0 || amountPaid < subtotal || !user}
                >
                    <ShoppingCart size={16} />
                    Complete Sale
                </button>
            </div>
        </>
    );
}