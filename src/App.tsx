import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { RequireAuth, RequireRole } from "./components/RequireAuth";
import Login from "./pages/Login";
import AccessDenied from "./pages/AccessDenied";
import AdminDashboard from "./pages/AdminDashboard";
import ManagerLayout from "./pages/manager/ManagerLayout";
import ManagerDashboardPage from "./pages/manager/ManagerDashboardPage";
import ManagerSalesPage from "./pages/manager/ManagerSalesPage";
import ManagerOrdersPage from "./pages/manager/ManagerOrdersPage";
import ManagerLaybysPage from "./pages/manager/ManagerLaybysPage";
import ManagerPaymentsPage from "./pages/manager/ManagerPaymentsPage";
import ManagerCustomersPage from "./pages/manager/ManagerCustomersPage";
import ManagerProductsPage from "./pages/manager/ManagerProductsPage";
import ManagerCategoriesPage from "./pages/manager/ManagerCategoriesPage";
import ManagerInventoryPage from "./pages/manager/ManagerInventoryPage";
import ManagerSuppliersPage from "./pages/manager/ManagerSuppliersPage";
import ManagerPurchasesPage from "./pages/manager/ManagerPurchasesPage";
import ManagerExpensesPage from "./pages/manager/ManagerExpensesPage";
import ManagerStaffPage from "./pages/manager/ManagerStaffPage";
import SalesReportsPage from "./pages/manager/SalesReportsPage";
import InventoryReportsPage from "./pages/manager/InventoryReportsPage";
import FinancialReportsPage from "./pages/manager/FinancialReportsPage";
import CustomerReportsPage from "./pages/manager/CustomerReportsPage";
import ManagerSettingsPage from "./pages/manager/ManagerSettingsPage";
import CashierLayout from "./pages/cashier/CashierLayout";
import CashierDashboardPage from "./pages/cashier/CashierDashboardPage";
import CashierCustomersPage from "./pages/cashier/CashierCustomersPage";
import CashierCustomerOrdersPage from "./pages/cashier/CashierCustomerOrdersPage";
import CustomerRegistration from "./pages/cashier/CustomerRegistration";
import CustomerProfilePage from "./pages/cashier/CustomerProfilePage";
import AddCategory from "./pages/cashier/AddCategory";
import AddProduct from "./pages/cashier/AddProduct";
import CaptureSales from "./pages/cashier/SalesPage";
import LaybyPage from "./pages/cashier/LaybyPage";
import ViewLaybys from "./pages/cashier/ViewLaybys";
import ViewCategories from "./pages/cashier/ViewCategories";
import ViewProducts from "./pages/cashier/ViewProducts";
import OrderPage from "./pages/cashier/OrderPage";
import ViewOrders from "./pages/cashier/ViewOrders";
import PaymentPage from "./pages/cashier/PaymentPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <RequireRole allowedRoles={["admin"]}>
                  <AdminDashboard />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/manager"
            element={
              <RequireAuth>
                <RequireRole allowedRoles={["manager", "admin"]}>
                  <ManagerLayout />
                </RequireRole>
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="/manager/dashboard" replace />} />
            <Route path="dashboard" element={<ManagerDashboardPage />} />
            <Route path="sales" element={<ManagerSalesPage />} />
            <Route path="orders" element={<ManagerOrdersPage />} />
            <Route path="laybys" element={<ManagerLaybysPage />} />
            <Route path="payments" element={<ManagerPaymentsPage />} />
            <Route path="customers" element={<ManagerCustomersPage />} />
            <Route path="products" element={<ManagerProductsPage />} />
            <Route path="categories" element={<ManagerCategoriesPage />} />
            <Route path="inventory" element={<ManagerInventoryPage />} />
            <Route path="suppliers" element={<ManagerSuppliersPage />} />
            <Route path="purchases" element={<ManagerPurchasesPage />} />
            <Route path="expenses" element={<ManagerExpensesPage />} />
            <Route path="staff" element={<ManagerStaffPage />} />
            <Route path="reports/sales" element={<SalesReportsPage />} />
            <Route path="reports/inventory" element={<InventoryReportsPage />} />
            <Route path="reports/financial" element={<FinancialReportsPage />} />
            <Route path="reports/customers" element={<CustomerReportsPage />} />
            <Route path="settings" element={<ManagerSettingsPage />} />
          </Route>
          <Route
            path="/cashier"
            element={
              <RequireAuth>
                <RequireRole allowedRoles={["cashier"]}>
                  <CashierLayout />
                </RequireRole>
              </RequireAuth>
            }
          >
            <Route index element={<CashierDashboardPage />} />
            <Route path="customers" element={<CashierCustomersPage />} />
            <Route path="customer/:customerId/orders" element={<CashierCustomerOrdersPage />} />
            <Route path="register-customer" element={<CustomerRegistration />} />
            <Route path="customer/:customerId/profile" element={<CustomerProfilePage />} />
            <Route path="add-category" element={<AddCategory />} />
            <Route path="add-product" element={<AddProduct/>} />
            <Route path="capture-sales" element={<CaptureSales/>} />
            <Route path="layby" element={<LaybyPage />} />
            <Route path="view-laybys" element={<ViewLaybys />} />
            <Route path="view-categories" element={<ViewCategories />} />
            <Route path="view-products" element={<ViewProducts />} />
            <Route path="orders" element={<OrderPage />} />
            <Route path="view-orders" element={<ViewOrders />} />
            <Route path="payments" element={<PaymentPage />} />
          </Route>
          <Route path="/access-denied" element={<AccessDenied />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
