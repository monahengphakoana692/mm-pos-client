import axios from "axios";

// Get API URL from environment or use default
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000, // 15 seconds timeout
});

// Request interceptor: attach the auth token. Never log request bodies
// (they may contain sensitive data such as customer details).
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("mm_pos_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: clear session state on 401 and route to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Handle 401 Unauthorized - token invalid/expired
      if (error.response.status === 401) {
        localStorage.removeItem("mm_pos_token");
        localStorage.removeItem("mm_pos_user");
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);

export default api;