import {
    useEffect,
    useMemo,
    useState,
    useRef
} from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, Plus, PackagePlus, ListOrdered } from "lucide-react";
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
    phone: string;
    email?: string;
};

type CartItem = {
    productId: number;
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    total: number;
};

export default function LaybyPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();

    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);

    const [search, setSearch] = useState("");
    const [customerSearch, setCustomerSearch] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [showCustomerResults, setShowCustomerResults] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [deposit, setDeposit] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [expiryDate, setExpiryDate] = useState("");
    const [notes, setNotes] = useState("");

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const searchInputRef = useRef<HTMLInputElement>(null);
    const customerSearchRef = useRef<HTMLInputElement>(null);
    const [showResults, setShowResults] = useState(false);

    useEffect(() => {
        loadProducts();
        loadCustomers();

        // Set default expiry date to 30 days from now
        const defaultExpiry = new Date();
        defaultExpiry.setDate(defaultExpiry.getDate() + 30);
        setExpiryDate(defaultExpiry.toISOString().split('T')[0]);
    }, []);

    const loadProducts = async () => {
        try {
            const response = await api.get("/admin/models/products");
            if (response.data.success) {
                setProducts(response.data.data);
            }
        } catch (err) {
            console.error("Load products error:", err);
        }
    };

    const loadCustomers = async () => {
        try {
            const response = await api.get("/admin/customers");
            if (response.data.success) {
                setCustomers(response.data.data);
            }
        } catch (err) {
            console.error("Load customers error:", err);
        }
    };

    // Filter customers based on search
    const filteredCustomers = useMemo(() => {
        if (!customerSearch.trim()) return [];
        const keyword = customerSearch.toLowerCase();
        return customers.filter(customer =>
            `${customer.firstName} ${customer.lastName}`.toLowerCase().includes(keyword) ||
            customer.phone.includes(keyword) ||
            customer.email?.toLowerCase().includes(keyword)
        ).slice(0, 10);
    }, [customers, customerSearch]);

    // Filter products based on search
    const filteredProducts = useMemo(() => {
        if (!search.trim()) return [];
        const keyword = search.toLowerCase();
        return products.filter(product =>
            product.productName.toLowerCase().includes(keyword) ||
            product.sku.toLowerCase().includes(keyword) ||
            product.barcode?.toLowerCase().includes(keyword)
        ).slice(0, 10);
    }, [products, search]);

    const selectCustomer = (customer: Customer) => {
        setSelectedCustomer(customer);
        setCustomerSearch(`${customer.firstName} ${customer.lastName} - ${customer.phone}`);
        setShowCustomerResults(false);
        setError("");
    };

    const clearCustomer = () => {
        setSelectedCustomer(null);
        setCustomerSearch("");
        setShowCustomerResults(false);
    };

    // Add product to cart
    const addToCart = () => {
        if (!selectedProduct) {
            setError("Please select a product first.");
            return;
        }

        if ((selectedProduct.inventory?.quantityAvailable ?? 0) <= 0) {
            setError("Product is out of stock.");
            return;
        }

        setCart(prev => {
            const exists = prev.find(item => item.productId === selectedProduct.productId);

            if (exists) {
                return prev.map(item => {
                    if (item.productId !== selectedProduct.productId) return item;
                    const qty = item.quantity + 1;
                    return {
                        ...item,
                        quantity: qty,
                        total: qty * item.unitPrice
                    };
                });
            }

            return [
                ...prev,
                {
                    productId: selectedProduct.productId,
                    productName: selectedProduct.productName,
                    sku: selectedProduct.sku,
                    quantity: 1,
                    unitPrice: Number(selectedProduct.sellingPrice),
                    total: Number(selectedProduct.sellingPrice)
                }
            ];
        });

        setSelectedProduct(null);
        setSearch("");
        setShowResults(false);
        setError("");
    };

    // Select product from search results
    const selectProduct = (product: Product) => {
        setSelectedProduct(product);
        setSearch(product.productName);
        setShowResults(false);
        setError("");
    };

    // Update quantity
    const updateQuantity = (index: number, value: number) => {
        const newQuantity = Math.max(1, value);
        const updated = [...cart];
        updated[index].quantity = newQuantity;
        updated[index].total = newQuantity * updated[index].unitPrice;
        setCart(updated);
    };

    // Remove item from cart
    const removeItem = (index: number) => {
        setCart(cart.filter((_, i) => i !== index));
    };

    // Calculate totals
    const subtotal = useMemo(() => {
        return cart.reduce((sum, item) => sum + item.total, 0);
    }, [cart]);

    const balance = subtotal - deposit;

    const notifyError = (message: string) => toast.show(message, "error");
    const notifySuccess = (message: string) => toast.show(message);

    // Create layby
    const createLayby = async () => {
        setError("");

        if (!user) {
            notifyError("You are not logged in.");
            return;
        }

        if (!selectedCustomer) {
            notifyError("Please select a customer.");
            return;
        }

        if (cart.length === 0) {
            notifyError("Cart is empty. Please add products.");
            return;
        }

        if (deposit < 0) {
            notifyError("Deposit cannot be negative.");
            return;
        }

        if (deposit > subtotal) {
            notifyError("Deposit cannot exceed total amount.");
            return;
        }

        if (!expiryDate) {
            notifyError("Please select an expiry date.");
            return;
        }

        const expiry = new Date(expiryDate);
        const today = new Date();
        if (expiry <= today) {
            notifyError("Expiry date must be in the future.");
            return;
        }

        setSubmitting(true);

        try {
            const laybyData = {
                customerId: Number(selectedCustomer.customerId),
                userId: user.userId,
                items: cart.map(item => ({
                    productId: item.productId,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice
                })),
                deposit: deposit,
                paymentMethod: paymentMethod,
                expiryDate: expiryDate,
                notes: notes || null
            };

            console.log("Creating layby:", laybyData);

            const response = await api.post("/admin/laybys", laybyData);

            if (response.data.success) {
                notifySuccess("Layby created successfully!");
                setCart([]);
                setDeposit(0);
                clearCustomer();
                setNotes("");
                setSearch("");
                setSelectedProduct(null);
                const defaultExpiry = new Date();
                defaultExpiry.setDate(defaultExpiry.getDate() + 30);
                setExpiryDate(defaultExpiry.toISOString().split('T')[0]);
            } else {
                notifyError(response.data.message || "Failed to create layby.");
            }
        } catch (err: any) {
            console.error("Create layby error:", err);
            notifyError(
                err.response?.data?.message ||
                "Unable to create layby. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Format currency
    const formatCurrency = (amount: any): string => {
        const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
        if (isNaN(numAmount) || numAmount === null || numAmount === undefined) {
            return 'M0.00';
        }
        return `M${numAmount.toFixed(2)}`;
    };

    // Navigate to view laybys page
    const goToViewLaybys = () => {
        navigate("/cashier/view-laybys");
    };

    return (
        <>
            <ManagerPageHeader
                title="Create Layby"
                subtitle="Create a layby agreement with a deposit."
                actions={
                    <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={goToViewLaybys}>
                        <ListOrdered size={16} />
                        View Laybys
                    </button>
                }
            />

            <div className="m-card">
                <h3 className="m-card-header">Customer & Layby Details</h3>
                <div className="m-form-grid">
                    <div className="m-field">
                        <label htmlFor="customerSearch">Customer *</label>
                        <div className="m-search" style={{ background: "#ffffff", gap: "0.5rem" }}>
                            <Search size={16} />
                            <input
                                id="customerSearch"
                                ref={customerSearchRef}
                                type="text"
                                placeholder="Search by name, phone, or email..."
                                value={customerSearch}
                                onChange={(e) => {
                                    setCustomerSearch(e.target.value);
                                    setShowCustomerResults(true);
                                    if (!e.target.value) {
                                        clearCustomer();
                                    }
                                }}
                                onFocus={() => setShowCustomerResults(true)}
                                onBlur={() => {
                                    setTimeout(() => setShowCustomerResults(false), 200);
                                }}
                            />
                            {selectedCustomer && (
                                <button
                                    type="button"
                                    className="m-icon-btn"
                                    onClick={clearCustomer}
                                    aria-label="Clear customer"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                        {showCustomerResults && customerSearch && filteredCustomers.length > 0 && (
                            <div className="m-card" style={{ padding: "0.5rem", marginTop: "0.35rem" }}>
                                {filteredCustomers.map(customer => (
                                    <button
                                        key={customer.customerId}
                                        type="button"
                                        style={{ display: "block", width: "100%", textAlign: "left", padding: "0.5rem", background: "transparent", border: "none", cursor: "pointer", borderRadius: "8px" }}
                                        className="m-user-cell"
                                        onMouseDown={() => selectCustomer(customer)}
                                    >
                                        <span className="m-avatar">
                                            {(customer.firstName.charAt(0) + customer.lastName.charAt(0)).toUpperCase()}
                                        </span>
                                        <span>
                                            <span className="m-user-cell-name">{customer.firstName} {customer.lastName}</span>
                                            <span className="m-cell-muted"> {customer.phone}</span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                        {showCustomerResults && customerSearch && filteredCustomers.length === 0 && (
                            <div className="m-card" style={{ padding: "0.75rem", marginTop: "0.35rem" }}>
                                <p className="m-cell-muted">No customers found.</p>
                            </div>
                        )}
                        {selectedCustomer && (
                            <div className="m-detail-rows">
                                <div className="m-detail-row"><span>Customer</span><span>{selectedCustomer.firstName} {selectedCustomer.lastName}</span></div>
                                <div className="m-detail-row"><span>Phone</span><span>{selectedCustomer.phone}</span></div>
                                {selectedCustomer.email && (
                                    <div className="m-detail-row"><span>Email</span><span>{selectedCustomer.email}</span></div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="m-field">
                        <label htmlFor="expiryDate">Expiry Date *</label>
                        <input
                            id="expiryDate"
                            type="date"
                            className="m-input"
                            value={expiryDate}
                            onChange={(e) => setExpiryDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                        />
                    </div>

                    <div className="m-field">
                        <label htmlFor="deposit">Deposit (M)</label>
                        <input
                            id="deposit"
                            type="number"
                            min="0"
                            max={subtotal}
                            className="m-input"
                            value={deposit}
                            onChange={(e) => setDeposit(Number(e.target.value))}
                            placeholder="0.00"
                        />
                    </div>

                    <div className="m-field">
                        <label htmlFor="paymentMethod">Payment Method</label>
                        <select
                            id="paymentMethod"
                            className="m-select-input"
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                            <option value="CASH">Cash</option>
                            <option value="CARD">Card</option>
                            <option value="MOBILE_MONEY">Mobile Money</option>
                        </select>
                    </div>

                    <div className="m-field m-field--full">
                        <label htmlFor="notes">Notes</label>
                        <textarea
                            id="notes"
                            className="m-textarea"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Additional notes..."
                            rows={1}
                        />
                    </div>
                </div>
            </div>

            {/* Products Section */}
            <div className="m-card">
                <h3 className="m-card-header">Products</h3>
                <div className="m-field">
                    <label htmlFor="productSearch">Search Product</label>
                    <div className="m-search" style={{ background: "#ffffff", gap: "0.5rem" }}>
                        <Search size={16} />
                        <input
                            id="productSearch"
                            ref={searchInputRef}
                            type="text"
                            placeholder="Search by name, SKU, or barcode..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setShowResults(true);
                                if (!e.target.value) {
                                    setSelectedProduct(null);
                                }
                            }}
                            onFocus={() => setShowResults(true)}
                            onBlur={() => {
                                setTimeout(() => setShowResults(false), 200);
                            }}
                        />
                    </div>
                    {showResults && search && filteredProducts.length > 0 && (
                        <div className="m-card" style={{ padding: "0.5rem", marginTop: "0.35rem" }}>
                            {filteredProducts.map(product => (
                                <button
                                    key={product.productId}
                                    type="button"
                                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", textAlign: "left", padding: "0.5rem", background: "transparent", border: "none", cursor: "pointer", borderRadius: "8px", gap: "0.5rem" }}
                                    onMouseDown={() => selectProduct(product)}
                                >
                                    <div>
                                        <strong className="m-user-cell-name">{product.productName}</strong>
                                        <span className="m-cell-muted"> SKU: {product.sku}</span>
                                    </div>
                                    <span className="m-cell-muted">
                                        {formatCurrency(product.sellingPrice)} &middot; Stock: {product.inventory?.quantityAvailable ?? 0}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                    {selectedProduct && (
                        <button type="button" className="m-btn m-btn--primary m-btn--sm" style={{ marginTop: "0.75rem" }} onClick={addToCart}>
                            <Plus size={16} />
                            Add {selectedProduct.productName} to cart ({formatCurrency(selectedProduct.sellingPrice)})
                        </button>
                    )}
                </div>
            </div>

            {/* Cart Table */}
            <div className="m-table-wrap">
                <div className="m-table-scroll">
                    <table className="m-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Qty</th>
                                <th>Price</th>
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
                                            onChange={(e) =>
                                                updateQuantity(index, Number(e.target.value))
                                            }
                                        />
                                    </td>
                                    <td className="m-cell-money">{formatCurrency(item.unitPrice)}</td>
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
                                    <td colSpan={5} className="m-empty-state"><p>No products added yet.</p></td>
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

            {/* Summary */}
            <div className="m-card">
                <div className="m-detail-rows">
                    <div className="m-detail-row"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                    <div className="m-detail-row"><span>Deposit</span><span>{formatCurrency(deposit)}</span></div>
                    <div className="m-detail-row"><span>Balance</span><span>{formatCurrency(balance)}</span></div>
                </div>

                <button
                    type="button"
                    className="m-btn m-btn--primary"
                    style={{ marginTop: "1rem", width: "100%" }}
                    onClick={createLayby}
                    disabled={
                        submitting ||
                        cart.length === 0 ||
                        !selectedCustomer ||
                        !expiryDate ||
                        deposit < 0
                    }
                >
                    <PackagePlus size={16} />
                    {submitting ? "Creating..." : "Create Layby"}
                </button>
            </div>
        </>
    );
}