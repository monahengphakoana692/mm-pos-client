import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "./Login.css";

function Login() {
    const navigate = useNavigate();
    const { login, isAuthenticated } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
            const user = JSON.parse(localStorage.getItem("mm_pos_user") || "{}");
            const role = user?.roleName?.toLowerCase() || "";
            
            if (role.includes("cashier")) {
                navigate("/cashier", { replace: true });
            } else if (role.includes("manager")) {
                navigate("/manager", { replace: true });
            } else {
                navigate("/admin", { replace: true });
            }
        }
    }, [isAuthenticated, navigate]);

    const handleLogin = async () => {
        if (isLoading) return;

        setError("");
        setMessage("");

        if (!username.trim() || !password.trim()) {
            setError("Please enter both username and password.");
            return;
        }

        setIsLoading(true);

        try {
            console.log("Attempting login with:", { username: username.trim() });
            
            // Try multiple endpoints if needed
            let response;
            try {
                response = await api.post("/auth/login", {
                    username: username.trim(),
                    password
                });
            } catch (firstError: any) {
                console.log("First attempt failed, trying /login");
                // Fallback to /login if /auth/login fails
                response = await api.post("/login", {
                    username: username.trim(),
                    password
                });
            }

            console.log("Login response:", response.data);

            if (response.data.success) {
                login({
                    token: response.data.token,
                    user: response.data.user
                });

                setMessage("Login successful! Redirecting...");

                const role = response.data.user.roleName.toLowerCase();
                console.log("User role:", role);

                // Small delay before redirect
                setTimeout(() => {
                    if (role.includes("cashier")) {
                        navigate("/cashier", { replace: true });
                    } else if (role.includes("manager")) {
                        navigate("/manager", { replace: true });
                    } else {
                        navigate("/admin", { replace: true });
                    }
                }, 500);
            } else {
                setError(response.data.message || "Login failed.");
            }
        } catch (err: any) {
            console.error("Login error details:", {
                message: err.message,
                response: err.response?.data,
                status: err.response?.status,
                config: err.config
            });

            if (err.response?.status === 401) {
                setError("Invalid username or password.");
            } else if (err.response?.status === 404) {
                setError("Login endpoint not found. Please check server configuration.");
            } else if (err.code === "ERR_NETWORK") {
                setError("Cannot connect to server. Please check if backend is running.");
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to connect to the server. Please check your connection."
                );
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-brand">
                    <div className="brand-icon">M&M</div>
                    <div className="brand-text">
                        <p className="login-title">M&amp;M HOME</p>
                        <span>Collection Management</span>
                    </div>
                </div>

                <p className="login-subtitle">Sign in to continue to the Business Intelligence Console.</p>

                <div className="login-field">
                    <label>Username</label>
                    <input
                        placeholder="Enter your username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        disabled={isLoading}
                    />
                </div>

                <div className="login-field">
                    <label>Password</label>
                    <input
                        placeholder="Enter your password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                handleLogin();
                            }
                        }}
                        disabled={isLoading}
                    />
                </div>

                <button 
                    className="login-button" 
                    onClick={handleLogin} 
                    disabled={isLoading}
                >
                    {isLoading ? "Logging in..." : "Login"}
                </button>

                {message && <div className="login-feedback login-feedback--success">{message}</div>}
                {error && <div className="login-feedback login-feedback--error">{error}</div>}
            </div>
        </div>
    );
}

export default Login;