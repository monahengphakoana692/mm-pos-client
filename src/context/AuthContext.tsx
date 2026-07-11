import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

type UserProfile = {
  userId: number;
  username: string;
  email?: string;
  roleId: number;
  roleName: string;
  status: string;
};

type AuthContextType = {
  user: UserProfile | null;
  token: string | null;
  login: (payload: { token: string; user: UserProfile }) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "mm_pos_user";
const TOKEN_STORAGE_KEY = "mm_pos_token";
const INACTIVITY_TIMEOUT = 5 * 60 * 1000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const timeoutRef = useRef<number | null>(null);

  const [user, setUser] = useState<UserProfile | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  });

  useEffect(() => {
    if (!user || !token) return;
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }, [user, token]);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    navigate("/");
  }, [navigate]);

  const login = useCallback((payload: { token: string; user: UserProfile }) => {
    setUser(payload.user);
    setToken(payload.token);
    if (typeof window !== "undefined") {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(payload.user));
      localStorage.setItem(TOKEN_STORAGE_KEY, payload.token);
    }
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (!user) return;
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      logout();
    }, INACTIVITY_TIMEOUT);
  }, [logout, user]);

  useEffect(() => {
    if (!user) return;

    resetInactivityTimer();

    const activityEvents = ["mousemove", "mousedown", "keydown", "touchstart", "scroll"];
    activityEvents.forEach((eventName) => window.addEventListener(eventName, resetInactivityTimer));

    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
      activityEvents.forEach((eventName) => window.removeEventListener(eventName, resetInactivityTimer));
    };
  }, [resetInactivityTimer, user]);

  const value = useMemo(() => ({ user, token, login, logout }), [user, token, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
