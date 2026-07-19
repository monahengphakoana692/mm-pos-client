import {
    useEffect,
    useMemo,
    useState,
    useRef
} from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "./css/LaybyPage.css";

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
    
    const [message, setMessage] = useState("");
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

    // Create layby
    const createLayby = async () => {
        setMessage("");
        setError("");

        if (!user) {
            setError("You are not logged in.");
            return;
        }

        if (!selectedCustomer) {
            setError("Please select a customer.");
            return;
        }

        if (cart.length === 0) {
            setError("Cart is empty. Please add products.");
            return;
        }

        if (deposit < 0) {
            setError("Deposit cannot be negative.");
            return;
        }

        if (deposit > subtotal) {
            setError("Deposit cannot exceed total amount.");
            return;
        }

        if (!expiryDate) {
            setError("Please select an expiry date.");
            return;
        }

        const expiry = new Date(expiryDate);
        const today = new Date();
        if (expiry <= today) {
            setError("Expiry date must be in the future.");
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
                setMessage("Layby created successfully!");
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
                setError(response.data.message || "Failed to create layby.");
            }
        } catch (err: any) {
            console.error("Create layby error:", err);
            setError(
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
        <div className="layby-page">
            <div className="layby-container">
                <div className="layby-header">
                    <h2>Create Layby</h2>
                    <button 
                        className="view-laybys-btn"
                        onClick={goToViewLaybys}
                    >
                        View Laybys
                    </button>
                </div>

                {message && <div className="success-message">{message}</div>}
                {error && <div className="error-message">{error}</div>}

                {/* Customer & Details Form - Compact Row Layout */}
                <div className="layby-form">
                    <div className="form-row">
                        <div className="form-group customer-search-group">
                            <label>Customer *</label>
                            <div className="search-wrapper">
                                <input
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
                                    className="customer-search-input"
                                />
                                {selectedCustomer && (
                                    <button 
                                        className="clear-customer-btn"
                                        onClick={clearCustomer}
                                        type="button"
                                    >
                                        ✕
                                    </button>
                                )}
                                {showCustomerResults && customerSearch && filteredCustomers.length > 0 && (
                                    <div className="search-results customer-results">
                                        {filteredCustomers.map(customer => (
                                            <div
                                                key={customer.customerId}
                                                className="search-item"
                                                onMouseDown={() => selectCustomer(customer)}
                                            >
                                                <strong>{customer.firstName} {customer.lastName}</strong>
                                                <br />
                                                <span className="customer-phone">📞 {customer.phone}</span>
                                                {customer.email && (
                                                    <span className="customer-email">✉️ {customer.email}</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {showCustomerResults && customerSearch && filteredCustomers.length === 0 && (
                                    <div className="search-results no-results">
                                        <p>No customers found.</p>
                                    </div>
                                )}
                            </div>
                            {selectedCustomer && (
                                <div className="selected-customer-info">
                                    <span className="customer-name">
                                        {selectedCustomer.firstName} {selectedCustomer.lastName}
                                    </span>
                                    <span className="customer-phone">📞 {selectedCustomer.phone}</span>
                                    {selectedCustomer.email && (
                                        <span className="customer-email">✉️ {selectedCustomer.email}</span>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="form-group">
                            <label>Expiry Date *</label>
                            <input
                                type="date"
                                value={expiryDate}
                                onChange={(e) => setExpiryDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>

                        <div className="form-group">
                            <label>Deposit (M)</label>
                            <input
                                type="number"
                                min="0"
                                max={subtotal}
                                value={deposit}
                                onChange={(e) => setDeposit(Number(e.target.value))}
                                placeholder="0.00"
                            />
                        </div>

                        <div className="form-group">
                            <label>Payment Method</label>
                            <select
                                value={paymentMethod}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                            >
                                <option value="CASH">Cash</option>
                                <option value="CARD">Card</option>
                                <option value="MOBILE_MONEY">Mobile Money</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group full-width">
                            <label>Notes</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Additional notes..."
                                rows={1}
                            />
                        </div>
                    </div>
                </div>

                {/* Products Section */}
                <div className="products-section">
                    <h3>Products</h3>
                    
                    <div className="product-search">
                        <div className="search-wrapper">
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Search Product..."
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
                            {showResults && search && filteredProducts.length > 0 && (
                                <div className="search-results">
                                    {filteredProducts.map(product => (
                                        <div
                                            key={product.productId}
                                            className="search-item"
                                            onMouseDown={() => selectProduct(product)}
                                        >
                                            <strong>{product.productName}</strong>
                                            <br />
                                            <span className="sku">SKU: {product.sku}</span>
                                            <span className="price">
                                                {formatCurrency(product.sellingPrice)}
                                            </span>
                                            <span className="stock">
                                                Stock: {product.inventory?.quantityAvailable ?? 0}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button 
                            className="add-btn"
                            onClick={addToCart}
                            disabled={!selectedProduct}
                        >
                            Add
                        </button>
                    </div>

                    {selectedProduct && (
                        <div className="selected-product">
                            Selected: <strong>{selectedProduct.productName}</strong>
                            <span className="price">{formatCurrency(selectedProduct.sellingPrice)}</span>
                        </div>
                    )}
                </div>

                {/* Cart Table */}
                <div className="cart-section">
                    <table className="product-table">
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
                                    <td>{item.productName}</td>
                                    <td>
                                        <input
                                            type="number"
                                            min="1"
                                            value={item.quantity}
                                            onChange={(e) => 
                                                updateQuantity(index, Number(e.target.value))
                                            }
                                        />
                                    </td>
                                    <td>{formatCurrency(item.unitPrice)}</td>
                                    <td>{formatCurrency(item.total)}</td>
                                    <td>
                                        <button
                                            className="remove-btn"
                                            onClick={() => removeItem(index)}
                                        >
                                            ✕
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {cart.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="empty-cart">
                                        No products added yet
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Summary */}
                <div className="summary-box">
                    <div className="summary-row">
                        <span>Subtotal</span>
                        <span>{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="summary-row deposit">
                        <span>Deposit</span>
                        <span>{formatCurrency(deposit)}</span>
                    </div>
                    <div className="summary-row balance">
                        <span>Balance</span>
                        <span>{formatCurrency(balance)}</span>
                    </div>
                </div>

                {/* Create Button */}
                <button
                    className="create-btn"
                    onClick={createLayby}
                    disabled={
                        submitting || 
                        cart.length === 0 || 
                        !selectedCustomer || 
                        !expiryDate ||
                        deposit < 0
                    }
                >
                    {submitting ? "Creating..." : "Create Layby"}
                </button>
            </div>
        </div>
    );
}