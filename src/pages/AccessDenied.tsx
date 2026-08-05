import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AccessDenied() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleGoHome = () => {
    const role = (user?.roleName || "").toLowerCase();
    if (role.includes("cashier")) {
      navigate("/cashier", { replace: true });
    } else if (role.includes("manager")) {
      navigate("/manager", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f8fafc",
        padding: "24px"
      }}
    >
      <div
        style={{
          maxWidth: 460,
          width: "100%",
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: 12,
          padding: "40px",
          textAlign: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.06)"
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            margin: "0 auto 16px",
            borderRadius: "50%",
            background: "#fee2e2",
            color: "#b91c1c",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            fontWeight: 700
          }}
        >
          403
        </div>
        <h2 style={{ margin: "0 0 8px", fontSize: 22 }}>Access Denied</h2>
        <p style={{ margin: "0 0 24px", color: "#475569", fontSize: 14, lineHeight: 1.6 }}>
          You do not have permission to view this page. If you believe this is a mistake,
          contact your administrator.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button
            type="button"
            onClick={handleGoHome}
            style={{
              padding: "10px 18px",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              background: "#fff",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
              color: "#1e293b"
            }}
          >
            Go to My Dashboard
          </button>
          <button
            type="button"
            onClick={() => logout()}
            style={{
              padding: "10px 18px",
              borderRadius: 8,
              border: "none",
              background: "#0f172a",
              color: "#fff",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}