import api from "./api";
import type {
  Sale,
  Order,
  Layby,
  Payment,
  Customer,
  Product,
  Category,
  Supplier,
  Purchase,
  Expense,
  StaffMember,
  InventoryItem,
  ChartDatum,
  ActivityItem,
  PaymentMethod,
  OrderStatus,
  LaybyStatus,
  PurchaseStatus,
  StockStatus
} from "../pages/manager/mockData";

export type DashboardData = {
  stats: {
    todaySales: number;
    todayOrders: number;
    activeLaybys: number;
    outstandingReceivables: number;
    lowStockProducts: number;
    totalCustomers: number;
    salesToday: number;
    salesThisWeek: number;
    salesThisMonth: number;
    weekVsLast: number;
    monthVsLast: number;
  };
  salesTrend: ChartDatum[];
  salesByCashier: ChartDatum[];
  salesByPaymentMethod: ChartDatum[];
  topSellingProducts: ChartDatum[];
  recentSales: Sale[];
  lowStockItems: InventoryItem[];
  activities: ActivityItem[];
};

export type SalesReportData = {
  summary: { salesToday: number; salesThisWeek: number; salesThisMonth: number };
  salesByCashier: ChartDatum[];
  salesByPaymentMethod: ChartDatum[];
  topSellingProducts: ChartDatum[];
};

export type InventoryReportData = {
  summary: { totalProducts: number; totalStock: number; lowStockItems: number; outOfStockItems: number; totalValue: number };
  inventory: InventoryItem[];
  inventoryValuation: ChartDatum[];
  fastMovingProducts: ChartDatum[];
  slowMoving: Array<{ product: string; stock: number; daysInStock: number }>;
  stockMovements: StockMovementEntry[];
};

export type StockMovementEntry = {
  id: string;
  product: string;
  type: string;
  quantity: number;
  user: string;
  date: string;
};

export type FinancialReportData = {
  revenue: number;
  expenses: number;
  grossProfit: number;
  netProfit: number;
  outstandingReceivables: number;
  expenseBreakdown: Array<{ category: string; amount: number }>;
  monthlyRevenue: ChartDatum[];
  monthlyExpenses: ChartDatum[];
};

export type CustomerReportData = {
  totalCustomers: number;
  newCustomersThisMonth: number;
  customersWithBalance: number;
  outstandingTotal: number;
  topCustomers: Array<{ name: string; purchases: number; totalSpent: number }>;
  customersWithOutstanding: Array<{ name: string; balance: number }>;
};

const pad = (n: number): string => String(n).padStart(2, "0");

const fullName = (u: { firstName?: string; lastName?: string } | null | undefined): string =>
  u ? `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() : "";

const customerName = (c: { firstName?: string; lastName?: string } | null | undefined): string =>
  c ? `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim() : "Walk-in Customer";

const toDateStr = (d: Date | string): string => {
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return String(d);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const toDateLabel = (d: Date | string): string => {
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return String(d);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
};

export const mapPaymentMethod = (method?: string | null): PaymentMethod => {
  switch (method) {
    case "CARD":
      return "Card";
    case "MOBILE_MONEY":
      return "Mobile Money";
    case "BANK_TRANSFER":
      return "Bank Transfer";
    case "CASH":
      return "Cash";
    default:
      return "Cash";
  }
};

export const toBackendPaymentMethod = (method: PaymentMethod): string => {
  switch (method) {
    case "Card":
      return "CARD";
    case "Mobile Money":
      return "MOBILE_MONEY";
    case "Bank Transfer":
      return "BANK_TRANSFER";
    default:
      return "CASH";
  }
};

const getApiError = (error: unknown): string => {
  if (error && typeof error === "object" && "response" in error) {
    const resp = (error as { response?: { data?: { message?: string } } }).response;
    if (resp?.data?.message) return resp.data.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
};

// ==============================
// DASHBOARD
// ==============================

const mapSale = (s: any): Sale => ({
  id: s.invoiceNumber ?? String(s.saleId),
  customer: customerName(s.customer),
  cashier: fullName(s.user) || "Unknown",
  items: (s.saleItems ?? []).reduce((sum: number, item: any) => sum + Number(item.quantity), 0),
  subtotal: Number(s.subtotal ?? 0),
  discount: Number(s.discount ?? 0),
  tax: Number(s.tax ?? 0),
  total: Number(s.total ?? 0),
  paymentMethod: mapPaymentMethod(s.payments?.[0]?.paymentMethod),
  status: s.paymentStatus === "PAID" ? "Completed" : s.paymentStatus === "PARTIAL" ? "Pending" : "Pending",
  date: toDateStr(s.saleDate)
});

export const getDashboard = async (): Promise<DashboardData> => {
  const response = await api.get("/manager/dashboard");
  const d = response.data.data;
  const inventory = mapInventoryItems(
    (d.lowStockItems ?? []).map((item: any) => ({
      product: item.product,
      category: item.product?.category,
      quantityAvailable: item.quantityAvailable,
      reorderLevel: item.reorderLevel
    }))
  );
  return {
    stats: {
      todaySales: Number(d.stats.todaySales ?? 0),
      todayOrders: Number(d.stats.todayOrders ?? 0),
      activeLaybys: Number(d.stats.activeLaybys ?? 0),
      outstandingReceivables: Number(d.stats.outstandingReceivables ?? 0),
      lowStockProducts: Number(d.stats.lowStockProducts ?? 0),
      totalCustomers: Number(d.stats.totalCustomers ?? 0),
      salesToday: Number(d.stats.salesToday ?? 0),
      salesThisWeek: Number(d.stats.salesThisWeek ?? 0),
      salesThisMonth: Number(d.stats.salesThisMonth ?? 0),
      weekVsLast: Number(d.stats.weekVsLast ?? 0),
      monthVsLast: Number(d.stats.monthVsLast ?? 0)
    },
    salesTrend: (d.salesTrend ?? []).map((point: any) => ({ label: point.label, value: Number(point.value) })),
    salesByCashier: (d.salesByCashier ?? []).map((point: any) => ({ label: point.label, value: Number(point.value) })),
    salesByPaymentMethod: (d.salesByPaymentMethod ?? []).map((point: any) => ({
      label: point.label,
      value: Number(point.value)
    })),
    topSellingProducts: (d.topSellingProducts ?? []).map((point: any) => ({
      label: point.label,
      value: Number(point.value)
    })),
    recentSales: (d.recentSales ?? []).map(mapSale),
    lowStockItems: inventory,
    activities: (d.activities ?? []).map((a: any) => ({
      id: String(a.id),
      text: String(a.text),
      time: String(a.time),
      type: ["sale", "stock", "price", "customer", "layby", "staff"].includes(a.type)
        ? (a.type as ActivityItem["type"])
        : "sale"
    }))
  };
};

// ==============================
// SALES
// ==============================

export const getSales = async (): Promise<Sale[]> => {
  const response = await api.get("/manager/sales", {
    params: { startDate: "2000-01-01", endDate: "2100-01-01" }
  });
  return (response.data.data.sales ?? []).map(mapSale);
};

// ==============================
// ORDERS
// ==============================

const mapOrderStatus = (status: string): OrderStatus => {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "IN_PROGRESS":
      return "Processing";
    case "READY":
      return "Ready";
    case "DELIVERED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Pending";
  }
};

export const toBackendOrderStatus = (status: OrderStatus): string => {
  switch (status) {
    case "Processing":
      return "IN_PROGRESS";
    case "Ready":
      return "READY";
    case "Completed":
      return "DELIVERED";
    case "Cancelled":
      return "CANCELLED";
    default:
      return "PENDING";
  }
};

const mapOrder = (o: any): Order => ({
  id: o.orderNumber ?? String(o.orderId),
  customer: customerName(o.customer),
  items: (o.items ?? []).reduce((sum: number, item: any) => sum + Number(item.quantity), 0),
  total: Number(o.total ?? 0),
  status: mapOrderStatus(o.status),
  createdBy: fullName(o.user) || "Unknown",
  date: toDateStr(o.createdAt)
});

export const getOrders = async (): Promise<Order[]> => {
  const response = await api.get("/manager/orders");
  return (response.data.data ?? []).map(mapOrder);
};

export const updateOrderStatus = async (orderId: string, status: OrderStatus): Promise<void> => {
  await api.put(`/manager/orders/${orderId}/status`, { status: toBackendOrderStatus(status) });
};

// ==============================
// LAYBYS
// ==============================

const mapLaybyStatus = (status: string): LaybyStatus => {
  switch (status) {
    case "COMPLETED":
      return "Completed";
    case "EXPIRED":
      return "Expired";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Active";
  }
};

const mapLayby = (l: any): Layby => ({
  id: l.laybyNumber ?? String(l.laybyId),
  customer: customerName(l.customer),
  totalAmount: Number(l.totalAmount ?? 0),
  deposit: Number(l.deposit ?? 0),
  paidAmount: Number(l.totalAmount ?? 0) - Number(l.balance ?? 0),
  balance: Number(l.balance ?? 0),
  expiryDate: toDateStr(l.expiryDate),
  status: mapLaybyStatus(l.status),
  createdBy: fullName(l.user) || "Unknown",
  date: toDateStr(l.createdAt),
  payments: (l.payments ?? []).map((p: any) => ({
    id: String(p.paymentId ?? p.id),
    amount: Number(p.amount),
    method: mapPaymentMethod(p.paymentMethod),
    date: toDateStr(p.paymentDate),
    receivedBy: "Manager"
  }))
});

export const getLaybys = async (): Promise<Layby[]> => {
  const response = await api.get("/manager/laybys");
  return (response.data.data ?? []).map(mapLayby);
};

export const addLaybyPayment = async (laybyId: string, amount: number, method: PaymentMethod): Promise<void> => {
  await api.put(`/manager/laybys/${laybyId}/payment`, {
    amount,
    paymentMethod: toBackendPaymentMethod(method)
  });
};

export const cancelLayby = async (laybyId: string): Promise<void> => {
  await api.put(`/manager/laybys/${laybyId}/cancel`, {});
};

export const completeLayby = async (laybyId: string): Promise<void> => {
  await api.put(`/manager/laybys/${laybyId}/complete`, {});
};

// ==============================
// PAYMENTS
// ==============================

const mapPayment = (p: any): Payment => {
  const saleRef = p.sale?.invoiceNumber;
  const laybyRef = p.layby?.laybyNumber;
  const orderRef = p.order?.orderNumber;
  const ref = saleRef ?? laybyRef ?? orderRef ?? "CUS-0000";
  const customer = p.sale?.customer
    ? customerName(p.sale.customer)
    : p.layby?.customer
      ? customerName(p.layby.customer)
      : p.order?.customer
        ? customerName(p.order.customer)
        : "Walk-in Customer";
  const type = p.sale ? "Sale Payment" : p.layby ? "Layby Payment" : p.order ? "Customer Balance Payment" : "Sale Payment";
  return {
    id: `PAY-${String(p.paymentId).padStart(4, "0")}`,
    reference: ref,
    customer,
    amount: Number(p.amount ?? 0),
    method: mapPaymentMethod(p.paymentMethod),
    type,
    receivedBy: "Manager",
    date: toDateStr(p.paymentDate),
    status: "Completed"
  };
};

export const getPayments = async (): Promise<Payment[]> => {
  const response = await api.get("/manager/payments");
  return (response.data.data ?? []).map(mapPayment);
};

// ==============================
// CUSTOMERS
// ==============================

const mapCustomer = (c: any): Customer => ({
  id: `CUS-${String(c.customerId).padStart(4, "0")}`,
  name: `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim(),
  phone: c.phone ?? "",
  email: c.email ?? "",
  totalPurchases: 0,
  outstandingBalance: 0,
  status: c.status === false ? "Inactive" : "Active",
  registrationDate: toDateStr(c.registrationDate)
});

export const getCustomers = async (): Promise<Customer[]> => {
  const response = await api.get("/manager/customers");
  return (response.data.data ?? []).map(mapCustomer);
};

export const createCustomer = async (data: {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  address?: string;
}): Promise<void> => {
  await api.post("/manager/customers", data);
};

export const updateCustomer = async (
  customerId: string,
  data: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    address?: string;
    status?: boolean;
  }
): Promise<void> => {
  const numericId = Number(customerId.replace(/\D/g, "")) || customerId;
  await api.put(`/manager/customers/${numericId}`, data);
};

export const getCustomerOrders = async (customerId: string): Promise<Order[]> => {
  const numericId = Number(customerId.replace(/\D/g, "")) || customerId;
  const response = await api.get(`/manager/customers/${numericId}/orders`);
  return (response.data.data ?? []).map(mapOrder);
};

// ==============================
// PRODUCTS
// ==============================

const mapProduct = (p: any): Product => ({
  id: `PRD-${String(p.productId).padStart(4, "0")}`,
  name: p.productName ?? "",
  sku: p.sku ?? "",
  barcode: p.barcode ?? "Pending",
  category: p.category?.categoryName ?? "Uncategorized",
  costPrice: Number(p.costPrice ?? 0),
  sellingPrice: Number(p.sellingPrice ?? 0),
  taxable: Boolean(p.taxable),
  stock: Number(p.inventory?.quantityAvailable ?? 0),
  minStock: Number(p.inventory?.reorderLevel ?? 5),
  status: p.status === false ? "Inactive" : "Active",
  lastUpdated: toDateStr(p.updatedAt)
});

const mapInventoryItems = (inventory: any[]): InventoryItem[] =>
  inventory.map((item) => {
    const product = mapProduct(item.product);
    const stock = Number(item.quantityAvailable ?? item.product?.inventory?.quantityAvailable ?? 0);
    const minStock = Number(item.reorderLevel ?? item.product?.inventory?.reorderLevel ?? 5);
    const stockStatus: StockStatus =
      stock === 0 ? "Out of Stock" : stock <= minStock ? "Low Stock" : "In Stock";
    return {
      ...product,
      stock,
      minStock,
      stockStatus,
      inventoryValue: stock * product.costPrice
    };
  });

export const getProducts = async (): Promise<Product[]> => {
  const response = await api.get("/manager/products");
  return (response.data.data ?? []).map(mapProduct);
};

export const createProduct = async (data: {
  categoryId: number;
  sku: string;
  barcode?: string;
  productName: string;
  description?: string;
  sellingPrice: number;
  costPrice: number;
  taxable: boolean;
  initialStock: number;
}): Promise<void> => {
  await api.post("/manager/products", data);
};

export const updateProduct = async (
  productId: string,
  data: {
    categoryId: number;
    sku: string;
    barcode?: string;
    productName: string;
    description?: string;
    sellingPrice: number;
    costPrice: number;
    taxable: boolean;
    status: boolean;
    stock?: number;
    minStock?: number;
  }
): Promise<void> => {
  const numericId = Number(productId.replace(/\D/g, "")) || productId;
  await api.put(`/manager/products/${numericId}`, data);
};

export const deleteProduct = async (productId: string): Promise<void> => {
  const numericId = Number(productId.replace(/\D/g, "")) || productId;
  await api.delete(`/manager/products/${numericId}`);
};

// ==============================
// CATEGORIES
// ==============================

const mapCategory = (c: any): Category => ({
  id: `CAT-${String(c.categoryId).padStart(4, "0")}`,
  name: c.categoryName ?? "",
  description: c.description ?? "",
  productCount: Number(c._count?.products ?? 0),
  status: "Active"
});

export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get("/manager/categories");
  return (response.data.data ?? []).map(mapCategory);
};

export const createCategory = async (data: { categoryName: string; description?: string }): Promise<void> => {
  await api.post("/manager/categories", data);
};

export const updateCategory = async (
  categoryId: string,
  data: { categoryName: string; description?: string }
): Promise<void> => {
  const numericId = Number(categoryId.replace(/\D/g, "")) || categoryId;
  await api.put(`/manager/categories/${numericId}`, data);
};

export const deleteCategory = async (categoryId: string): Promise<void> => {
  const numericId = Number(categoryId.replace(/\D/g, "")) || categoryId;
  await api.delete(`/manager/categories/${numericId}`);
};

// ==============================
// INVENTORY
// ==============================

export const getInventory = async (): Promise<InventoryItem[]> => {
  const response = await api.get("/manager/inventory/report");
  const inventory = response.data.data.inventory ?? [];
  return inventory.map((item: any) => {
    const product = mapProduct({ ...item.product, inventory: item });
    const stock = Number(item.quantityAvailable ?? 0);
    const minStock = Number(item.reorderLevel ?? 5);
    const stockStatus: StockStatus =
      stock === 0 ? "Out of Stock" : stock <= minStock ? "Low Stock" : "In Stock";
    return {
      ...product,
      stock,
      minStock,
      stockStatus,
      inventoryValue: stock * product.costPrice
    };
  });
};

export const adjustStock = async (productId: string, quantity: number, reason?: string): Promise<void> => {
  const numericId = Number(productId.replace(/\D/g, "")) || productId;
  const user = await getCurrentUserId();
  await api.put("/manager/inventory", { productId: numericId, quantity, reason, userId: user });
};

export const getStockMovements = async (): Promise<StockMovementEntry[]> => {
  const response = await api.get("/manager/stock-movements");
  return (response.data.data ?? []).map((m: any) => ({
    id: `MOV-${String(m.movementId).padStart(3, "0")}`,
    product: m.inventory?.product?.productName ?? "Unknown",
    type: m.movementType === "STOCK_IN" ? "Purchase Received" : m.movementType === "SALE" ? "Sale" : "Stock Adjustment",
    quantity: Number(m.quantity ?? 0),
    user: fullName(m.user) || "Unknown",
    date: toDateStr(m.movementDate)
  }));
};

// ==============================
// SUPPLIERS
// ==============================

const mapSupplier = (s: any): Supplier => ({
  id: `SUP-${String(s.supplierId).padStart(4, "0")}`,
  name: s.name ?? "",
  contactPerson: s.contactPerson ?? "",
  phone: s.phone ?? "",
  email: s.email ?? "",
  totalPurchases: Number(s.totalPurchases ?? 0),
  outstandingAmount: Number(s.outstandingAmount ?? 0),
  status: s.status === false ? "Inactive" : "Active"
});

export const getSuppliers = async (): Promise<Supplier[]> => {
  const response = await api.get("/manager/suppliers");
  return (response.data.data ?? []).map(mapSupplier);
};

export const createSupplier = async (data: {
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  address?: string;
}): Promise<void> => {
  await api.post("/manager/suppliers", data);
};

export const updateSupplier = async (
  supplierId: string,
  data: {
    name: string;
    contactPerson?: string;
    phone: string;
    email?: string;
    address?: string;
    status?: boolean;
  }
): Promise<void> => {
  const numericId = Number(supplierId.replace(/\D/g, "")) || supplierId;
  await api.put(`/manager/suppliers/${numericId}`, data);
};

export const deleteSupplier = async (supplierId: string): Promise<void> => {
  const numericId = Number(supplierId.replace(/\D/g, "")) || supplierId;
  await api.delete(`/manager/suppliers/${numericId}`);
};

// ==============================
// PURCHASES
// ==============================

const mapPurchaseStatus = (status: string): PurchaseStatus => {
  switch (status) {
    case "PAID":
      return "Paid";
    case "PARTIAL":
      return "Partially Paid";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Pending";
  }
};

const mapPurchase = (p: any): Purchase => ({
  id: p.purchaseNumber ?? String(p.purchaseId),
  supplier: p.supplier?.name ?? "Unknown",
  items: (p.items ?? []).reduce((sum: number, item: any) => sum + Number(item.quantity), 0),
  total: Number(p.totalAmount ?? 0),
  paymentStatus: mapPurchaseStatus(p.paymentStatus),
  receivedBy: fullName(p.user) || "Unknown",
  date: toDateStr(p.purchaseDate)
});

export const getPurchases = async (): Promise<Purchase[]> => {
  const response = await api.get("/manager/purchases");
  return (response.data.data ?? []).map(mapPurchase);
};

export const createPurchase = async (data: {
  supplierId: number;
  notes?: string;
  paymentStatus?: string;
  items: Array<{ productId: number; quantity: number; unitPrice: number }>;
}): Promise<void> => {
  await api.post("/manager/purchases", data);
};

export const updatePurchasePaymentStatus = async (
  purchaseId: string,
  paymentStatus: PurchaseStatus
): Promise<void> => {
  const numericId = Number(purchaseId.replace(/\D/g, "")) || purchaseId;
  const backend = paymentStatus === "Paid" ? "PAID" : paymentStatus === "Partially Paid" ? "PARTIAL" : paymentStatus === "Cancelled" ? "CANCELLED" : "PENDING";
  await api.put(`/manager/purchases/${numericId}`, { paymentStatus: backend });
};

// ==============================
// EXPENSES
// ==============================

const mapExpense = (e: any): Expense => ({
  id: `EXP-${String(e.expenseId).padStart(4, "0")}`,
  description: e.title ?? e.description ?? "",
  category: e.category ?? "Other",
  amount: Number(e.amount ?? 0),
  paymentMethod: "Cash",
  recordedBy: fullName(e.user) || "Unknown",
  date: toDateStr(e.expenseDate)
});

export const getExpenses = async (): Promise<Expense[]> => {
  const response = await api.get("/manager/expenses");
  return (response.data.data ?? []).map(mapExpense);
};

export const createExpense = async (data: {
  title: string;
  description?: string;
  category: string;
  amount: number;
  expenseDate?: string;
}): Promise<void> => {
  await api.post("/manager/expenses", data);
};

export const deleteExpense = async (expenseId: string): Promise<void> => {
  const numericId = Number(expenseId.replace(/\D/g, "")) || expenseId;
  await api.delete(`/manager/expenses/${numericId}`);
};

// ==============================
// STAFF
// ==============================

const mapStaffRole = (roleName: string): StaffMember["role"] => {
  const lower = roleName.toLowerCase();
  if (lower.includes("cashier")) return "Cashier";
  if (lower.includes("manager")) return "Manager";
  if (lower.includes("admin")) return "Administrator";
  return "Cashier";
};

const mapStaff = (u: any): StaffMember => ({
  id: `USR-${String(u.userId).padStart(4, "0")}`,
  name: `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim(),
  username: u.username ?? "",
  email: u.email ?? "",
  phone: u.phone ?? "",
  role: mapStaffRole(u.role?.roleName ?? ""),
  status: u.status === "ACTIVE" ? "Active" : "Inactive",
  lastLogin: u.lastLogin ? toDateLabel(u.lastLogin) : "Never"
});

export const getStaff = async (): Promise<StaffMember[]> => {
  const response = await api.get("/manager/staff");
  return (response.data.data ?? []).map(mapStaff);
};

export const createStaff = async (data: {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  email?: string;
  phone?: string;
  roleId: number;
  status: string;
}): Promise<void> => {
  await api.post("/manager/users", data);
};

export const updateStaff = async (
  staffId: string,
  data: {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    roleId: number;
    status: "ACTIVE" | "INACTIVE";
    password?: string;
  }
): Promise<void> => {
  const numericId = Number(staffId.replace(/\D/g, "")) || staffId;
  await api.put(`/manager/users/${numericId}`, data);
};

// ==============================
// REPORTS
// ==============================

export const getSalesReport = async (params?: { startDate?: string; endDate?: string }): Promise<SalesReportData> => {
  const response = await api.get("/manager/reports/sales", { params });
  const d = response.data.data;
  return {
    summary: {
      salesToday: Number(d.summary.salesToday ?? 0),
      salesThisWeek: Number(d.summary.salesThisWeek ?? 0),
      salesThisMonth: Number(d.summary.salesThisMonth ?? 0)
    },
    salesByCashier: (d.salesByCashier ?? []).map((point: any) => ({ label: point.label, value: Number(point.value) })),
    salesByPaymentMethod: (d.salesByPaymentMethod ?? []).map((point: any) => ({
      label: point.label,
      value: Number(point.value)
    })),
    topSellingProducts: (d.topSellingProducts ?? []).map((point: any) => ({
      label: point.label,
      value: Number(point.value)
    }))
  };
};

export const getInventoryReport = async (): Promise<InventoryReportData> => {
  const response = await api.get("/manager/reports/inventory");
  const d = response.data.data;
  return {
    summary: {
      totalProducts: Number(d.summary.totalProducts ?? 0),
      totalStock: Number(d.summary.totalStock ?? 0),
      lowStockItems: Number(d.summary.lowStockItems ?? 0),
      outOfStockItems: Number(d.summary.outOfStockItems ?? 0),
      totalValue: Number(d.summary.totalValue ?? 0)
    },
    inventory: (d.inventory ?? []).map((item: any) => {
      const product = mapProduct({ ...item.product, inventory: item });
      const stock = Number(item.quantityAvailable ?? 0);
      const minStock = Number(item.reorderLevel ?? 5);
      const stockStatus: StockStatus =
        stock === 0 ? "Out of Stock" : stock <= minStock ? "Low Stock" : "In Stock";
      return { ...product, stock, minStock, stockStatus, inventoryValue: stock * product.costPrice };
    }),
    inventoryValuation: (d.inventoryValuation ?? []).map((point: any) => ({
      label: point.label,
      value: Number(point.value)
    })),
    fastMovingProducts: (d.fastMovingProducts ?? []).map((point: any) => ({
      label: point.label,
      value: Number(point.value)
    })),
    slowMoving: (d.slowMoving ?? []).map((entry: any) => ({
      product: String(entry.product),
      stock: Number(entry.stock),
      daysInStock: Number(entry.daysInStock)
    })),
    stockMovements: (d.stockMovements ?? []).map((m: any) => ({
      id: `MOV-${String(m.movementId).padStart(3, "0")}`,
      product: m.inventory?.product?.productName ?? "Unknown",
      type: m.movementType === "STOCK_IN" ? "Purchase Received" : m.movementType === "SALE" ? "Sale" : "Stock Adjustment",
      quantity: Number(m.quantity ?? 0),
      user: fullName(m.user) || "Unknown",
      date: toDateStr(m.movementDate)
    }))
  };
};

export const getFinancialReport = async (): Promise<FinancialReportData> => {
  const response = await api.get("/manager/reports/financial");
  const d = response.data.data;
  return {
    revenue: Number(d.revenue ?? 0),
    expenses: Number(d.expenses ?? 0),
    grossProfit: Number(d.grossProfit ?? 0),
    netProfit: Number(d.netProfit ?? 0),
    outstandingReceivables: Number(d.outstandingReceivables ?? 0),
    expenseBreakdown: (d.expenseBreakdown ?? []).map((entry: any) => ({
      category: String(entry.category),
      amount: Number(entry.amount)
    })),
    monthlyRevenue: (d.monthlyRevenue ?? []).map((point: any) => ({ label: point.label, value: Number(point.value) })),
    monthlyExpenses: (d.monthlyExpenses ?? []).map((point: any) => ({
      label: point.label,
      value: Number(point.value)
    }))
  };
};

export const getCustomerReport = async (): Promise<CustomerReportData> => {
  const response = await api.get("/manager/reports/customers");
  const d = response.data.data;
  return {
    totalCustomers: Number(d.totalCustomers ?? 0),
    newCustomersThisMonth: Number(d.newCustomersThisMonth ?? 0),
    customersWithBalance: Number(d.customersWithBalance ?? 0),
    outstandingTotal: Number(d.outstandingTotal ?? 0),
    topCustomers: (d.topCustomers ?? []).map((entry: any) => ({
      name: String(entry.name),
      purchases: Number(entry.purchases),
      totalSpent: Number(entry.totalSpent)
    })),
    customersWithOutstanding: (d.customersWithOutstanding ?? []).map((entry: any) => ({
      name: String(entry.name),
      balance: Number(entry.balance)
    }))
  };
};

// ==============================
// SETTINGS
// ==============================

export const getSettings = async (): Promise<Record<string, string>> => {
  const response = await api.get("/manager/settings");
  return response.data.data ?? {};
};

export const saveSetting = async (key: string, value: string): Promise<void> => {
  await api.put(`/manager/settings/${encodeURIComponent(key)}`, { value });
};

// ==============================
// CURRENT USER
// ==============================

export const getCurrentUserId = async (): Promise<number> => {
  const raw = localStorage.getItem("mm_pos_user");
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { userId?: number };
      if (parsed.userId) return parsed.userId;
    } catch {
      // fall through
    }
  }
  return 1;
};

export { getApiError };
