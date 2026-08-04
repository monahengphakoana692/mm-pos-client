export type SaleStatus = "Completed" | "Refunded" | "Pending";

export type OrderStatus = "Pending" | "Processing" | "Ready" | "Completed" | "Cancelled";

export type LaybyStatus = "Active" | "Completed" | "Expired" | "Cancelled";

export type PaymentMethod = "Cash" | "Card" | "Mobile Money" | "Bank Transfer";

export type PaymentType = "Sale Payment" | "Layby Deposit" | "Layby Payment" | "Customer Balance Payment";

export type PaymentStatus = "Completed" | "Pending" | "Failed";

export type PurchaseStatus = "Pending" | "Partially Paid" | "Paid" | "Cancelled";

export type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";

export type Sale = {
  id: string;
  customer: string;
  cashier: string;
  items: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  date: string;
};

export type Order = {
  id: string;
  customer: string;
  items: number;
  total: number;
  status: OrderStatus;
  createdBy: string;
  date: string;
};

export type Layby = {
  id: string;
  customer: string;
  totalAmount: number;
  deposit: number;
  paidAmount: number;
  balance: number;
  expiryDate: string;
  status: LaybyStatus;
  createdBy: string;
  date: string;
  payments: { id: string; amount: number; method: PaymentMethod; date: string; receivedBy: string }[];
};

export type Payment = {
  id: string;
  reference: string;
  customer: string;
  amount: number;
  method: PaymentMethod;
  type: PaymentType;
  receivedBy: string;
  date: string;
  status: PaymentStatus;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string;
  totalPurchases: number;
  outstandingBalance: number;
  status: "Active" | "Inactive";
  registrationDate: string;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  taxable: boolean;
  stock: number;
  minStock: number;
  status: "Active" | "Inactive";
  lastUpdated: string;
};

export type Category = {
  id: string;
  name: string;
  description: string;
  productCount: number;
  status: "Active" | "Inactive";
};

export type Supplier = {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  totalPurchases: number;
  outstandingAmount: number;
  status: "Active" | "Inactive";
};

export type Purchase = {
  id: string;
  supplier: string;
  items: number;
  total: number;
  paymentStatus: PurchaseStatus;
  receivedBy: string;
  date: string;
};

export type Expense = {
  id: string;
  description: string;
  category: string;
  amount: number;
  paymentMethod: PaymentMethod;
  recordedBy: string;
  date: string;
};

export type StaffMember = {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: "Manager" | "Cashier" | "Administrator";
  status: "Active" | "Inactive";
  lastLogin: string;
};

export type ActivityItem = {
  id: string;
  text: string;
  time: string;
  type: "sale" | "stock" | "price" | "customer" | "layby" | "staff";
};

export type ChartDatum = { label: string; value: number };

export type InventoryItem = Product & {
  stockStatus: StockStatus;
  inventoryValue: number;
};

export const cashiers = ["John Motaung", "Palesa Khumalo", "Teboho Radebe"];

export const paymentMethods: PaymentMethod[] = ["Cash", "Card", "Mobile Money", "Bank Transfer"];

export const paymentTypes: PaymentType[] = [
  "Sale Payment",
  "Layby Deposit",
  "Layby Payment",
  "Customer Balance Payment"
];

export const expenseCategories = ["Rent", "Utilities", "Salaries", "Transport", "Maintenance", "Supplies", "Other"];

export const staffRoles = ["Manager", "Cashier", "Administrator"];

export const orderStatuses: OrderStatus[] = ["Pending", "Processing", "Ready", "Completed", "Cancelled"];

export const laybyStatuses: LaybyStatus[] = ["Active", "Completed", "Expired", "Cancelled"];

export const purchaseStatuses: PurchaseStatus[] = ["Pending", "Partially Paid", "Paid", "Cancelled"];

export const saleStatuses: SaleStatus[] = ["Completed", "Refunded", "Pending"];

export const sales: Sale[] = [
  { id: "INV-2608-0001", customer: "Thabo Mokoena", cashier: "John Motaung", items: 3, subtotal: 8650, discount: 300, tax: 1252.5, total: 9602.5, paymentMethod: "Mobile Money", status: "Completed", date: "2026-08-04" },
  { id: "INV-2608-0002", customer: "Walk-in Customer", cashier: "Palesa Khumalo", items: 2, subtotal: 5200, discount: 0, tax: 780, total: 5980, paymentMethod: "Card", status: "Completed", date: "2026-08-04" },
  { id: "INV-2608-0003", customer: "Lerato Nkosi", cashier: "Teboho Radebe", items: 5, subtotal: 4120, discount: 200, tax: 588, total: 4508, paymentMethod: "Cash", status: "Completed", date: "2026-08-04" },
  { id: "INV-2608-0004", customer: "Kabelo Mofokeng", cashier: "John Motaung", items: 1, subtotal: 3600, discount: 0, tax: 540, total: 4140, paymentMethod: "Bank Transfer", status: "Pending", date: "2026-08-03" },
  { id: "INV-2608-0005", customer: "Nthabiseng Tau", cashier: "Palesa Khumalo", items: 4, subtotal: 8900, discount: 500, tax: 1260, total: 9660, paymentMethod: "Mobile Money", status: "Completed", date: "2026-08-03" },
  { id: "INV-2608-0006", customer: "Mapula Sefako", cashier: "Teboho Radebe", items: 2, subtotal: 2550, discount: 0, tax: 382.5, total: 2932.5, paymentMethod: "Cash", status: "Completed", date: "2026-08-02" },
  { id: "INV-2608-0007", customer: "Sello Mabena", cashier: "John Motaung", items: 6, subtotal: 7400, discount: 350, tax: 1057.5, total: 8107.5, paymentMethod: "Card", status: "Refunded", date: "2026-08-02" },
  { id: "INV-2608-0008", customer: "Rethabile Moloi", cashier: "Palesa Khumalo", items: 2, subtotal: 1700, discount: 0, tax: 255, total: 1955, paymentMethod: "Cash", status: "Completed", date: "2026-08-01" },
  { id: "INV-2608-0009", customer: "Thabo Mokoena", cashier: "Teboho Radebe", items: 3, subtotal: 3900, discount: 0, tax: 585, total: 4485, paymentMethod: "Mobile Money", status: "Completed", date: "2026-08-01" },
  { id: "INV-2608-0010", customer: "Walk-in Customer", cashier: "John Motaung", items: 1, subtotal: 850, discount: 0, tax: 127.5, total: 977.5, paymentMethod: "Cash", status: "Completed", date: "2026-07-31" },
  { id: "INV-2608-0011", customer: "Nthabiseng Tau", cashier: "Palesa Khumalo", items: 4, subtotal: 6100, discount: 250, tax: 877.5, total: 6727.5, paymentMethod: "Bank Transfer", status: "Completed", date: "2026-07-30" },
  { id: "INV-2608-0012", customer: "Kabelo Mofokeng", cashier: "Teboho Radebe", items: 2, subtotal: 2200, discount: 0, tax: 330, total: 2530, paymentMethod: "Card", status: "Pending", date: "2026-07-30" }
];

export const orders: Order[] = [
  { id: "ORD-2608-0001", customer: "Thabo Mokoena", items: 3, total: 8650, status: "Processing", createdBy: "John Motaung", date: "2026-08-04" },
  { id: "ORD-2608-0002", customer: "Lerato Nkosi", items: 2, total: 4120, status: "Ready", createdBy: "Palesa Khumalo", date: "2026-08-04" },
  { id: "ORD-2608-0003", customer: "Kabelo Mofokeng", items: 1, total: 3600, status: "Completed", createdBy: "Teboho Radebe", date: "2026-08-03" },
  { id: "ORD-2608-0004", customer: "Nthabiseng Tau", items: 4, total: 8900, status: "Pending", createdBy: "John Motaung", date: "2026-08-03" },
  { id: "ORD-2608-0005", customer: "Mapula Sefako", items: 2, total: 2550, status: "Completed", createdBy: "Palesa Khumalo", date: "2026-08-02" },
  { id: "ORD-2608-0006", customer: "Sello Mabena", items: 6, total: 7400, status: "Cancelled", createdBy: "Teboho Radebe", date: "2026-08-02" },
  { id: "ORD-2608-0007", customer: "Rethabile Moloi", items: 2, total: 1700, status: "Completed", createdBy: "John Motaung", date: "2026-08-01" },
  { id: "ORD-2608-0008", customer: "Thabo Mokoena", items: 5, total: 7300, status: "Pending", createdBy: "Palesa Khumalo", date: "2026-08-04" }
];

export const laybys: Layby[] = [
  { id: "LYB-0001", customer: "Nthabiseng Tau", totalAmount: 8900, deposit: 3000, paidAmount: 5500, balance: 3400, expiryDate: "2026-09-15", status: "Active", createdBy: "John Motaung", date: "2026-06-20", payments: [
    { id: "PAY-9004", amount: 3000, method: "Mobile Money", date: "2026-06-20", receivedBy: "John Motaung" },
    { id: "PAY-9104", amount: 2500, method: "Mobile Money", date: "2026-07-15", receivedBy: "John Motaung" }
  ] },
  { id: "LYB-0002", customer: "Lerato Nkosi", totalAmount: 5200, deposit: 1500, paidAmount: 1500, balance: 3700, expiryDate: "2026-08-10", status: "Active", createdBy: "Palesa Khumalo", date: "2026-07-10", payments: [
    { id: "PAY-9003", amount: 1500, method: "Cash", date: "2026-07-10", receivedBy: "Palesa Khumalo" }
  ] },
  { id: "LYB-0003", customer: "Sello Mabena", totalAmount: 7400, deposit: 2500, paidAmount: 7400, balance: 0, expiryDate: "2026-07-05", status: "Completed", createdBy: "Teboho Radebe", date: "2026-05-05", payments: [
    { id: "PAY-9113", amount: 2500, method: "Cash", date: "2026-05-05", receivedBy: "Teboho Radebe" },
    { id: "PAY-9114", amount: 4900, method: "Mobile Money", date: "2026-07-04", receivedBy: "Teboho Radebe" }
  ] },
  { id: "LYB-0004", customer: "Thabo Mokoena", totalAmount: 3600, deposit: 1000, paidAmount: 2000, balance: 1600, expiryDate: "2026-08-02", status: "Expired", createdBy: "John Motaung", date: "2026-06-02", payments: [
    { id: "PAY-9124", amount: 1000, method: "Cash", date: "2026-06-02", receivedBy: "John Motaung" },
    { id: "PAY-9125", amount: 1000, method: "Mobile Money", date: "2026-06-30", receivedBy: "John Motaung" }
  ] },
  { id: "LYB-0005", customer: "Kabelo Mofokeng", totalAmount: 6100, deposit: 2000, paidAmount: 3200, balance: 2900, expiryDate: "2026-10-01", status: "Active", createdBy: "Palesa Khumalo", date: "2026-07-01", payments: [
    { id: "PAY-9007", amount: 2000, method: "Cash", date: "2026-07-01", receivedBy: "Palesa Khumalo" },
    { id: "PAY-9135", amount: 1200, method: "Cash", date: "2026-08-01", receivedBy: "John Motaung" }
  ] },
  { id: "LYB-0006", customer: "Mapula Sefako", totalAmount: 2550, deposit: 800, paidAmount: 2550, balance: 0, expiryDate: "2026-06-28", status: "Completed", createdBy: "Teboho Radebe", date: "2026-05-28", payments: [
    { id: "PAY-9146", amount: 800, method: "Cash", date: "2026-05-28", receivedBy: "Teboho Radebe" },
    { id: "PAY-9147", amount: 1750, method: "Mobile Money", date: "2026-06-25", receivedBy: "Teboho Radebe" }
  ] },
  { id: "LYB-0007", customer: "Rethabile Moloi", totalAmount: 3900, deposit: 1200, paidAmount: 1200, balance: 2700, expiryDate: "2026-09-20", status: "Active", createdBy: "John Motaung", date: "2026-07-20", payments: [
    { id: "PAY-9009", amount: 1200, method: "Card", date: "2026-07-20", receivedBy: "John Motaung" }
  ] },
  { id: "LYB-0008", customer: "Walk-in Customer", totalAmount: 4800, deposit: 1500, paidAmount: 1500, balance: 3300, expiryDate: "2026-07-12", status: "Cancelled", createdBy: "Palesa Khumalo", date: "2026-06-12", payments: [
    { id: "PAY-9158", amount: 1500, method: "Cash", date: "2026-06-12", receivedBy: "Palesa Khumalo" }
  ] }
];

export const payments: Payment[] = [
  { id: "PAY-9001", reference: "INV-2608-0001", customer: "Thabo Mokoena", amount: 9602.5, method: "Mobile Money", type: "Sale Payment", receivedBy: "John Motaung", date: "2026-08-04", status: "Completed" },
  { id: "PAY-9002", reference: "INV-2608-0002", customer: "Walk-in Customer", amount: 5980, method: "Card", type: "Sale Payment", receivedBy: "Palesa Khumalo", date: "2026-08-04", status: "Completed" },
  { id: "PAY-9003", reference: "LYB-0002", customer: "Lerato Nkosi", amount: 1500, method: "Cash", type: "Layby Deposit", receivedBy: "Palesa Khumalo", date: "2026-07-10", status: "Completed" },
  { id: "PAY-9004", reference: "LYB-0001", customer: "Nthabiseng Tau", amount: 2500, method: "Mobile Money", type: "Layby Payment", receivedBy: "John Motaung", date: "2026-07-15", status: "Completed" },
  { id: "PAY-9005", reference: "CUS-0002", customer: "Lerato Nkosi", amount: 800, method: "Bank Transfer", type: "Customer Balance Payment", receivedBy: "Teboho Radebe", date: "2026-08-03", status: "Completed" },
  { id: "PAY-9006", reference: "INV-2608-0005", customer: "Nthabiseng Tau", amount: 9660, method: "Mobile Money", type: "Sale Payment", receivedBy: "Palesa Khumalo", date: "2026-08-03", status: "Completed" },
  { id: "PAY-9007", reference: "LYB-0005", customer: "Kabelo Mofokeng", amount: 1200, method: "Cash", type: "Layby Payment", receivedBy: "John Motaung", date: "2026-08-01", status: "Completed" },
  { id: "PAY-9008", reference: "INV-2608-0004", customer: "Kabelo Mofokeng", amount: 4140, method: "Bank Transfer", type: "Sale Payment", receivedBy: "John Motaung", date: "2026-08-03", status: "Pending" },
  { id: "PAY-9009", reference: "LYB-0007", customer: "Rethabile Moloi", amount: 1200, method: "Card", type: "Layby Deposit", receivedBy: "Teboho Radebe", date: "2026-07-20", status: "Completed" },
  { id: "PAY-9010", reference: "CUS-0004", customer: "Nthabiseng Tau", amount: 500, method: "Mobile Money", type: "Customer Balance Payment", receivedBy: "Palesa Khumalo", date: "2026-08-02", status: "Completed" }
];

export const customers: Customer[] = [
  { id: "CUS-0001", name: "Thabo Mokoena", phone: "+266 6201 2345", email: "thabo@example.com", totalPurchases: 12, outstandingBalance: 0, status: "Active", registrationDate: "2025-11-12" },
  { id: "CUS-0002", name: "Lerato Nkosi", phone: "+266 5800 9921", email: "lerato@example.com", totalPurchases: 8, outstandingBalance: 2400, status: "Active", registrationDate: "2025-12-03" },
  { id: "CUS-0003", name: "Kabelo Mofokeng", phone: "+266 6302 1187", email: "kabelo@example.com", totalPurchases: 5, outstandingBalance: 0, status: "Active", registrationDate: "2026-01-18" },
  { id: "CUS-0004", name: "Nthabiseng Tau", phone: "+266 6512 4478", email: "nthabi@example.com", totalPurchases: 15, outstandingBalance: 3200, status: "Active", registrationDate: "2025-10-27" },
  { id: "CUS-0005", name: "Tshepo Ramotsoela", phone: "+266 6109 5562", email: "tshepo@example.com", totalPurchases: 3, outstandingBalance: 0, status: "Inactive", registrationDate: "2026-02-09" },
  { id: "CUS-0006", name: "Mapula Sefako", phone: "+266 6223 8901", email: "mapula@example.com", totalPurchases: 9, outstandingBalance: 0, status: "Active", registrationDate: "2026-03-22" },
  { id: "CUS-0007", name: "Sello Mabena", phone: "+266 6044 7733", email: "sello@example.com", totalPurchases: 6, outstandingBalance: 1500, status: "Active", registrationDate: "2026-04-15" },
  { id: "CUS-0008", name: "Rethabile Moloi", phone: "+266 5811 2244", email: "rethabile@example.com", totalPurchases: 2, outstandingBalance: 0, status: "Active", registrationDate: "2026-06-30" }
];

export const products: Product[] = [
  { id: "PRD-0001", name: "3-Seater Sofa", sku: "SKU-FUR-001", barcode: "6001212345678", category: "Furniture", costPrice: 3200, sellingPrice: 4600, taxable: true, stock: 14, minStock: 5, status: "Active", lastUpdated: "2026-08-01" },
  { id: "PRD-0002", name: "Queen Bed Frame", sku: "SKU-FUR-002", barcode: "6001212345679", category: "Furniture", costPrice: 4100, sellingPrice: 5800, taxable: true, stock: 3, minStock: 5, status: "Active", lastUpdated: "2026-07-29" },
  { id: "PRD-0003", name: "Double-Door Fridge", sku: "SKU-APP-001", barcode: "6001212345680", category: "Appliances", costPrice: 8200, sellingPrice: 10500, taxable: true, stock: 6, minStock: 4, status: "Active", lastUpdated: "2026-07-30" },
  { id: "PRD-0004", name: '32" LED TV', sku: "SKU-ELE-001", barcode: "6001212345681", category: "Electronics", costPrice: 2400, sellingPrice: 3600, taxable: true, stock: 0, minStock: 4, status: "Active", lastUpdated: "2026-07-28" },
  { id: "PRD-0005", name: "Microwave Oven", sku: "SKU-APP-002", barcode: "6001212345682", category: "Appliances", costPrice: 1100, sellingPrice: 1800, taxable: true, stock: 22, minStock: 6, status: "Active", lastUpdated: "2026-08-02" },
  { id: "PRD-0006", name: "Dining Table Set", sku: "SKU-FUR-003", barcode: "6001212345683", category: "Furniture", costPrice: 3800, sellingPrice: 5400, taxable: true, stock: 8, minStock: 4, status: "Active", lastUpdated: "2026-08-01" },
  { id: "PRD-0007", name: "Coffee Table", sku: "SKU-FUR-004", barcode: "6001212345684", category: "Furniture", costPrice: 900, sellingPrice: 1500, taxable: true, stock: 2, minStock: 5, status: "Active", lastUpdated: "2026-07-27" },
  { id: "PRD-0008", name: "Single Bed with Mattress", sku: "SKU-BED-001", barcode: "6001212345685", category: "Bedding", costPrice: 2100, sellingPrice: 3200, taxable: true, stock: 4, minStock: 6, status: "Active", lastUpdated: "2026-07-31" },
  { id: "PRD-0009", name: "4-Plate Electric Stove", sku: "SKU-APP-003", barcode: "6001212345686", category: "Appliances", costPrice: 2600, sellingPrice: 3900, taxable: true, stock: 11, minStock: 5, status: "Active", lastUpdated: "2026-08-02" },
  { id: "PRD-0010", name: "Bluetooth Speaker", sku: "SKU-ELE-002", barcode: "6001212345687", category: "Electronics", costPrice: 450, sellingPrice: 850, taxable: true, stock: 40, minStock: 10, status: "Active", lastUpdated: "2026-08-03" },
  { id: "PRD-0011", name: "Washing Machine", sku: "SKU-APP-004", barcode: "6001212345688", category: "Appliances", costPrice: 3600, sellingPrice: 5200, taxable: true, stock: 5, minStock: 4, status: "Active", lastUpdated: "2026-07-26" },
  { id: "PRD-0012", name: "Pendant Lamp", sku: "SKU-DEC-001", barcode: "6001212345689", category: "Home Decor", costPrice: 220, sellingPrice: 450, taxable: false, stock: 18, minStock: 6, status: "Inactive", lastUpdated: "2026-07-22" }
];

export const categories: Category[] = [
  { id: "CAT-0001", name: "Furniture", description: "Sofas, beds, tables and chairs", productCount: 12, status: "Active" },
  { id: "CAT-0002", name: "Appliances", description: "Fridges, stoves and washing machines", productCount: 9, status: "Active" },
  { id: "CAT-0003", name: "Electronics", description: "TVs, audio and mobile devices", productCount: 8, status: "Active" },
  { id: "CAT-0004", name: "Home Decor", description: "Rugs, curtains and wall art", productCount: 6, status: "Inactive" },
  { id: "CAT-0005", name: "Kitchenware", description: "Cookware, cutlery and utensils", productCount: 7, status: "Active" },
  { id: "CAT-0006", name: "Bedding", description: "Mattresses, pillows and linen", productCount: 5, status: "Active" }
];

export const suppliers: Supplier[] = [
  { id: "SUP-0001", name: "Maseru Distributors", contactPerson: "Lebohang Ntho", phone: "+266 5888 1234", email: "lebohang@maserudist.co.ls", totalPurchases: 12, outstandingAmount: 45000, status: "Active" },
  { id: "SUP-0002", name: "Butha-Buthe Wholesale", contactPerson: "Mpho Khotso", phone: "+266 6211 9090", email: "mpho@bbwholesale.co.ls", totalPurchases: 8, outstandingAmount: 15000, status: "Active" },
  { id: "SUP-0003", name: "Global Home Imports", contactPerson: "Alex Mokhele", phone: "+266 6040 1122", email: "alex@globalhome.co.ls", totalPurchases: 5, outstandingAmount: 0, status: "Active" },
  { id: "SUP-0004", name: "Leribe Furnishings", contactPerson: "Palesa Ramotse", phone: "+266 5812 3344", email: "palesa@leribefurn.co.ls", totalPurchases: 3, outstandingAmount: 0, status: "Inactive" },
  { id: "SUP-0005", name: "Mafeteng Appliances", contactPerson: "Thabo Sejane", phone: "+266 6330 7788", email: "thabo@mafetengapp.co.ls", totalPurchases: 6, outstandingAmount: 8900, status: "Active" }
];

export const purchases: Purchase[] = [
  { id: "PUR-2608-01", supplier: "Maseru Distributors", items: 8, total: 42500, paymentStatus: "Paid", receivedBy: "John Motaung", date: "2026-08-02" },
  { id: "PUR-2608-02", supplier: "Butha-Buthe Wholesale", items: 5, total: 18200, paymentStatus: "Partially Paid", receivedBy: "Palesa Khumalo", date: "2026-08-01" },
  { id: "PUR-2607-03", supplier: "Global Home Imports", items: 12, total: 96000, paymentStatus: "Paid", receivedBy: "Teboho Radebe", date: "2026-07-28" },
  { id: "PUR-2607-04", supplier: "Mafeteng Appliances", items: 6, total: 21400, paymentStatus: "Pending", receivedBy: "John Motaung", date: "2026-07-25" },
  { id: "PUR-2607-05", supplier: "Maseru Distributors", items: 4, total: 15800, paymentStatus: "Paid", receivedBy: "Palesa Khumalo", date: "2026-07-20" },
  { id: "PUR-2607-06", supplier: "Leribe Furnishings", items: 3, total: 12000, paymentStatus: "Cancelled", receivedBy: "Teboho Radebe", date: "2026-07-18" }
];

export const expenses: Expense[] = [
  { id: "EXP-9001", description: "Store rent for August", category: "Rent", amount: 12000, paymentMethod: "Bank Transfer", recordedBy: "John Motaung", date: "2026-08-01" },
  { id: "EXP-9002", description: "Electricity bill", category: "Utilities", amount: 2450, paymentMethod: "Mobile Money", recordedBy: "Palesa Khumalo", date: "2026-08-03" },
  { id: "EXP-9003", description: "Delivery van fuel", category: "Transport", amount: 1850, paymentMethod: "Cash", recordedBy: "Teboho Radebe", date: "2026-08-04" },
  { id: "EXP-9004", description: "Weekly wages", category: "Salaries", amount: 5600, paymentMethod: "Cash", recordedBy: "John Motaung", date: "2026-08-04" },
  { id: "EXP-9005", description: "Packaging supplies", category: "Supplies", amount: 780, paymentMethod: "Cash", recordedBy: "Palesa Khumalo", date: "2026-08-02" },
  { id: "EXP-9006", description: "Aircon repair", category: "Maintenance", amount: 1350, paymentMethod: "Mobile Money", recordedBy: "Teboho Radebe", date: "2026-08-01" },
  { id: "EXP-9007", description: "Water bill", category: "Utilities", amount: 640, paymentMethod: "Cash", recordedBy: "John Motaung", date: "2026-07-29" },
  { id: "EXP-9008", description: "Staff transport allowance", category: "Transport", amount: 2200, paymentMethod: "Mobile Money", recordedBy: "Palesa Khumalo", date: "2026-07-28" }
];

export const staff: StaffMember[] = [
  { id: "USR-0001", name: "John Motaung", username: "jmotaung", email: "john@mmhome.co.ls", phone: "+266 6000 1111", role: "Manager", status: "Active", lastLogin: "2026-08-04 08:15" },
  { id: "USR-0002", name: "Palesa Khumalo", username: "pkhumalo", email: "palesa@mmhome.co.ls", phone: "+266 6000 2222", role: "Cashier", status: "Active", lastLogin: "2026-08-04 09:02" },
  { id: "USR-0003", name: "Teboho Radebe", username: "tradebe", email: "teboho@mmhome.co.ls", phone: "+266 6000 3333", role: "Cashier", status: "Active", lastLogin: "2026-08-03 16:45" },
  { id: "USR-0004", name: "Lerato Masia", username: "lmasia", email: "lerato@mmhome.co.ls", phone: "+266 6000 4444", role: "Administrator", status: "Active", lastLogin: "2026-08-04 07:55" },
  { id: "USR-0005", name: "Sello Phiri", username: "sphiri", email: "sello@mmhome.co.ls", phone: "+266 6000 5555", role: "Cashier", status: "Inactive", lastLogin: "2026-07-21 11:20" },
  { id: "USR-0006", name: "Nthati Moeti", username: "nmoeti", email: "nthati@mmhome.co.ls", phone: "+266 6000 6666", role: "Cashier", status: "Active", lastLogin: "2026-08-03 13:10" }
];

export const activities: ActivityItem[] = [
  { id: "ACT-0001", text: "Cashier John created a sale of M9,602.50", time: "Today 10:24", type: "sale" },
  { id: "ACT-0002", text: "Manager updated product price for 3-Seater Sofa", time: "Today 09:40", type: "price" },
  { id: "ACT-0003", text: "Stock received from Maseru Distributors worth M42,500", time: "Today 09:05", type: "stock" },
  { id: "ACT-0004", text: "Customer Lerato made a layby payment", time: "Today 08:55", type: "layby" },
  { id: "ACT-0005", text: "New customer Rethabile registered", time: "Yesterday 17:32", type: "customer" },
  { id: "ACT-0006", text: "Refund processed for sale INV-2608-0007", time: "Yesterday 15:10", type: "sale" },
  { id: "ACT-0007", text: "Low stock alert raised for Queen Bed Frame", time: "Yesterday 14:20", type: "stock" },
  { id: "ACT-0008", text: "Cashier Palesa started a shift", time: "Yesterday 08:00", type: "staff" }
];

export const dashboardStats = {
  todaySales: 12450,
  todayOrders: 124,
  activeLaybys: 18,
  outstandingReceivables: 24500,
  lowStockProducts: 12,
  totalCustomers: 1245,
  salesToday: 12450,
  salesThisWeek: 71280,
  salesThisMonth: 295000,
  weekVsLast: 12.4,
  monthVsLast: 5.1
};

export const salesTrend: ChartDatum[] = [
  { label: "Jul 22", value: 6800 },
  { label: "Jul 23", value: 7400 },
  { label: "Jul 24", value: 6100 },
  { label: "Jul 25", value: 8900 },
  { label: "Jul 26", value: 7500 },
  { label: "Jul 27", value: 9200 },
  { label: "Jul 28", value: 8400 },
  { label: "Jul 29", value: 7800 },
  { label: "Jul 30", value: 9600 },
  { label: "Jul 31", value: 8800 },
  { label: "Aug 1", value: 10300 },
  { label: "Aug 2", value: 9100 },
  { label: "Aug 3", value: 11200 },
  { label: "Aug 4", value: 12450 }
];

export const salesByCashier: ChartDatum[] = [
  { label: "John", value: 31250 },
  { label: "Palesa", value: 28450 },
  { label: "Teboho", value: 18900 }
];

export const salesByPaymentMethod: ChartDatum[] = [
  { label: "Cash", value: 18450 },
  { label: "Card", value: 15250 },
  { label: "Mobile", value: 33250 },
  { label: "Bank", value: 10650 }
];

export const topSellingProducts: ChartDatum[] = [
  { label: "Sofa", value: 18400 },
  { label: "Fridge", value: 21000 },
  { label: "Bed", value: 11600 },
  { label: "Stove", value: 7800 },
  { label: "Dining", value: 10800 }
];

export const monthlyRevenue: ChartDatum[] = [
  { label: "Jan", value: 210000 },
  { label: "Feb", value: 235000 },
  { label: "Mar", value: 198000 },
  { label: "Apr", value: 246000 },
  { label: "May", value: 262000 },
  { label: "Jun", value: 254000 },
  { label: "Jul", value: 281000 },
  { label: "Aug", value: 295000 }
];

export const monthlyExpenses: ChartDatum[] = [
  { label: "Jan", value: 98000 },
  { label: "Feb", value: 104000 },
  { label: "Mar", value: 92000 },
  { label: "Apr", value: 111000 },
  { label: "May", value: 108000 },
  { label: "Jun", value: 116000 },
  { label: "Jul", value: 121000 },
  { label: "Aug", value: 118000 }
];

export const inventoryValuation: ChartDatum[] = [
  { label: "Furniture", value: 187200 },
  { label: "Appliances", value: 142300 },
  { label: "Electronics", value: 51200 },
  { label: "Home Decor", value: 8100 },
  { label: "Kitchenware", value: 23300 },
  { label: "Bedding", value: 64500 }
];

export const stockMovements = [
  { id: "MOV-001", product: "3-Seater Sofa", type: "Purchase Received", quantity: 10, user: "John Motaung", date: "2026-08-02" },
  { id: "MOV-002", product: "Microwave Oven", type: "Sale", quantity: -3, user: "Palesa Khumalo", date: "2026-08-01" },
  { id: "MOV-003", product: "Queen Bed Frame", type: "Stock Adjustment", quantity: 2, user: "Teboho Radebe", date: "2026-07-30" },
  { id: "MOV-004", product: '32" LED TV', type: "Sale", quantity: -1, user: "John Motaung", date: "2026-07-29" },
  { id: "MOV-005", product: "Double-Door Fridge", type: "Purchase Received", quantity: 5, user: "Palesa Khumalo", date: "2026-07-28" },
  { id: "MOV-006", product: "Bluetooth Speaker", type: "Stock Transfer", quantity: 8, user: "Teboho Radebe", date: "2026-07-27" },
  { id: "MOV-007", product: "Washing Machine", type: "Sale", quantity: -2, user: "John Motaung", date: "2026-07-26" },
  { id: "MOV-008", product: "Coffee Table", type: "Stock Adjustment", quantity: -3, user: "Palesa Khumalo", date: "2026-07-25" }
];

export const fastMovingProducts: ChartDatum[] = [
  { label: "Fridge", value: 24 },
  { label: "Sofa", value: 18 },
  { label: "Stove", value: 16 },
  { label: "Microwave", value: 14 },
  { label: "Speaker", value: 12 }
];

export const slowMovingProducts = [
  { product: "Pendant Lamp", stock: 18, daysInStock: 95 },
  { product: "Coffee Table", stock: 2, daysInStock: 60 },
  { product: "Home Decor range", stock: 14, daysInStock: 48 }
];

export const customerReportsData = {
  totalCustomers: 1245,
  newCustomersThisMonth: 38,
  customersWithBalance: 142,
  outstandingTotal: 24500,
  topCustomers: [
    { name: "Nthabiseng Tau", purchases: 15, totalSpent: 48600 },
    { name: "Thabo Mokoena", purchases: 12, totalSpent: 39850 },
    { name: "Mapula Sefako", purchases: 9, totalSpent: 22100 },
    { name: "Lerato Nkosi", purchases: 8, totalSpent: 19800 },
    { name: "Kabelo Mofokeng", purchases: 5, totalSpent: 14200 }
  ],
  customersWithOutstanding: [
    { name: "Nthabiseng Tau", balance: 3200 },
    { name: "Lerato Nkosi", balance: 2400 },
    { name: "Sello Mabena", balance: 1500 }
  ]
};

export const financialReportData = {
  revenue: 295000,
  expenses: 118000,
  grossProfit: 177000,
  netProfit: 159000,
  outstandingReceivables: 24500,
  expenseBreakdown: [
    { category: "Rent", amount: 12000 },
    { category: "Utilities", amount: 3090 },
    { category: "Salaries", amount: 5600 },
    { category: "Transport", amount: 4050 },
    { category: "Maintenance", amount: 1350 },
    { category: "Supplies", amount: 780 }
  ]
};

export function buildInventoryItems(productsList: Product[]): InventoryItem[] {
  return productsList.map((product) => {
    const stockStatus: StockStatus =
      product.stock === 0 ? "Out of Stock" : product.stock <= product.minStock ? "Low Stock" : "In Stock";
    return {
      ...product,
      stockStatus,
      inventoryValue: product.stock * product.costPrice
    };
  });
}

export const formatCurrency = (value: number): string =>
  "M " + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatNumber = (value: number): string => value.toLocaleString("en-US");

export function formatDate(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
