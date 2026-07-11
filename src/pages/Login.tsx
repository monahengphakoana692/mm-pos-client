import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "./Login.css";

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async () => {
        setError("");
        setMessage("");

        if (!username || !password) {
            setError("Please enter both username and password.");
            return;
        }

        setIsLoading(true);

        try {
            const response = await api.post("/login", {
                username,
                password
            });

            if (response.data.success) {
                const user = response.data.user;
                login({ token: response.data.token, user });
                setMessage("Login successful.");

                const roleName = user.roleName?.toLowerCase() || "";
                if (roleName.includes("cashier")) {
                    navigate("/cashier");
                } else if (roleName.includes("manager")) {
                    navigate("/manager");
                } else {
                    navigate("/admin");
                }
            } else {
                setError(response.data.message || "Login failed.");
            }
        } catch (err: any) {
            setError(err?.response?.data?.message || "Unable to connect to the server.");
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
                    />
                </div>

                <div className="login-field">
                    <label>Password</label>
                    <input
                        placeholder="Enter your password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button className="login-button" onClick={handleLogin} disabled={isLoading}>
                    {isLoading ? "Logging in..." : "Login"}
                </button>

                {message && <div className="login-feedback login-feedback--success">{message}</div>}
                {error && <div className="login-feedback login-feedback--error">{error}</div>}
            </div>
        </div>
    );
}

export default Login;
