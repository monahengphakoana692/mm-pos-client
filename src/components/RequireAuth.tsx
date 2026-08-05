import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Blocks unauthenticated users. Redirects to the login page.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}

/**
 * Blocks users whose role is not in the allowed list. Redirects to the
 * Access Denied page. Role checks are enforced server-side too; this is
 * a UX layer only.
 */
export function RequireRole({
  allowedRoles,
  children
}: {
  allowedRoles: string[];
  children: ReactNode;
}) {
  const { user } = useAuth();
  const role = (user?.roleName || "").toLowerCase();

  const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());
  const allowed = normalizedAllowed.some((r) => role === r || role.includes(r));

  if (!allowed) {
    return <Navigate to="/access-denied" replace />;
  }

  return <>{children}</>;
}