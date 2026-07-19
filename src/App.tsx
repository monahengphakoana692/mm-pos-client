import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import ManagerLayout from "./pages/manager/ManagerLayout";
import ManagerDashboardPage from "./pages/manager/ManagerDashboardPage";
import ManagerRecordsPage from "./pages/manager/ManagerRecordsPage";
import ManagerReportsPage from "./pages/manager/ManagerReportsPage";
import ManagerCorrectionsPage from "./pages/manager/ManagerCorrectionsPage";
import ManagerRegisterPage from "./pages/manager/ManagerRegisterPage";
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
import OrderPage from "./pages/cashier/OrderPage";
import ViewOrders from "./pages/cashier/ViewOrders";
import PaymentPage from "./pages/cashier/PaymentPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/manager" element={<ManagerLayout />}>
            <Route index element={<ManagerDashboardPage />} />
            <Route path="records" element={<ManagerRecordsPage />} />
            <Route path="reports" element={<ManagerReportsPage />} />
            <Route path="corrections" element={<ManagerCorrectionsPage />} />
            <Route path="register" element={<ManagerRegisterPage />} />
          </Route>
          <Route path="/cashier" element={<CashierLayout />}>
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
            <Route path="orders" element={<OrderPage />} />
            <Route path="view-orders" element={<ViewOrders />} />
            <Route path="payments" element={<PaymentPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
