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

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("mm_pos_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request for debugging
    console.log(`📤 ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    if (config.data) {
      console.log("Request data:", config.data);
    }
    
    return config;
  },
  (error) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`📥 ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error
      console.error("Response error:", {
        status: error.response.status,
        data: error.response.data,
        url: error.config?.url
      });
      
      // Handle 401 Unauthorized
      if (error.response.status === 401) {
        localStorage.removeItem("mm_pos_token");
        localStorage.removeItem("mm_pos_user");
        window.location.href = "/login";
      }
    } else if (error.request) {
      // No response received
      console.error("No response:", error.request);
    } else {
      // Request setup error
      console.error("Request error:", error.message);
    }
    
    return Promise.reject(error);
  }
);

export default api;