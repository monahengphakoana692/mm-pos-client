import DashboardLayout from "../layouts/DashboardLayout";

export default function AdminPage() {
  return (
    <DashboardLayout roleName="Admin Dashboard" active="admin">
      <div className="dashboard-module">
        <h3>Control Center</h3>
        <p>Manage company settings, approvals, and executive insights from one place.</p>
      </div>
      <div className="dashboard-module">
        <h3>Performance Metrics</h3>
        <p>Review consolidated sales, receipts, and operational KPIs for the whole business.</p>
      </div>
      <div className="dashboard-module">
        <h3>System Alerts</h3>
        <p>Monitor critical attention alerts and automated notifications for active accounts.</p>
      </div>
    </DashboardLayout>
  );
}
