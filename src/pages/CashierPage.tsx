import DashboardLayout from "../layouts/DashboardLayout";

export default function CashierPage() {
  return (
    <DashboardLayout roleName="Cashier Terminal" active="cashier">
      <div className="dashboard-module">
        <h3>Checkout Overview</h3>
        <p>Access quick transaction panels, receipts, and daily checkout totals.</p>
      </div>
      <div className="dashboard-module">
        <h3>Active Orders</h3>
        <p>View the latest active contracts, pending payments, and customer collections.</p>
      </div>
      <div className="dashboard-module">
        <h3>Shift Summary</h3>
        <p>Monitor your current shift status, cash drawer balance, and daily targets.</p>
      </div>
    </DashboardLayout>
  );
}
