import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";
import { useNavigate } from "react-router-dom";

export type UserProfile = {
    userId: number;
    username: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    roleId: number;
    roleName: string;
    status: string;
};

type LoginPayload = {
    token: string;
    user: UserProfile;
};

type AuthContextType = {
    user: UserProfile | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (payload: LoginPayload) => void;
    logout: () => void;
};

// Create context with a default value
const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "mm_pos_user";
const TOKEN_STORAGE_KEY = "mm_pos_token";
const INACTIVITY_TIMEOUT = 5 * 60 * 1000;

// Export the provider component
export function AuthProvider({ children }: { children: React.ReactNode }) {
    const navigate = useNavigate();
    const timeoutRef = useRef<number | null>(null);
    
    const [user, setUser] = useState<UserProfile | null>(() => {
        try {
            const stored = localStorage.getItem(USER_STORAGE_KEY);
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState<string | null>(() => {
        return localStorage.getItem(TOKEN_STORAGE_KEY);
    });

    const login = useCallback((payload: LoginPayload) => {
        setUser(payload.user);
        setToken(payload.token);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(payload.user));
        localStorage.setItem(TOKEN_STORAGE_KEY, payload.token);
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setToken(null);
        localStorage.removeItem(USER_STORAGE_KEY);
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        navigate("/", { replace: true });
    }, [navigate]);

    const resetTimer = useCallback(() => {
        if (!user) return;
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = window.setTimeout(() => {
            logout();
        }, INACTIVITY_TIMEOUT);
    }, [logout, user]);

    useEffect(() => {
        if (!user) return;

        resetTimer();
        const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];

        events.forEach(event => {
            window.addEventListener(event, resetTimer);
        });

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            events.forEach(event => {
                window.removeEventListener(event, resetTimer);
            });
        };
    }, [user, resetTimer]);

    useEffect(() => {
        if (user) {
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
        }
        if (token) {
            localStorage.setItem(TOKEN_STORAGE_KEY, token);
        }
    }, [user, token]);

    const value = useMemo(() => ({
        user,
        token,
        isAuthenticated: !!user && !!token,
        login,
        logout
    }), [user, token, login, logout]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// Export the hook as a function
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }
    return context;
}

// For Fast Refresh compatibility, also export the context if needed
export { AuthContext };