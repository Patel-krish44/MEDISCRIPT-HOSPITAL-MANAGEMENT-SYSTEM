import axios from "axios";
import toast from "react-hot-toast";

const API = axios.create({
  baseURL: "http://localhost:5000",
});

// Attach admin identity header automatically when signed in as Admin
API.interceptors.request.use((config) => {
  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("user_id");
  if (role === "Admin" && userId) {
    config.headers["x-admin-id"] = userId;
  }
  return config;
});

// Response interceptor for centralized error handling
API.interceptors.response.use(
  (response) => {
    // Success - return response as is
    return response;
  },
  (error) => {
    // Error handling
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const message = error.response.data?.message || "An error occurred";

      switch (status) {
        case 400:
          toast.error(`Bad Request: ${message}`);
          break;
        case 401:
          toast.error("Unauthorized. Please login again.");
          // Redirect to login after a short delay
          setTimeout(() => {
            localStorage.clear();
            window.location.href = "/login";
          }, 1500);
          break;
        case 403:
          toast.error("Access denied. You don't have permission.");
          break;
        case 404:
          toast.error("Resource not found");
          break;
        case 500:
          toast.error("Server error. Please try again later.");
          break;
        default:
          toast.error(message);
      }
    } else if (error.request) {
      // Request made but no response received
      toast.error("Network error. Please check your connection.");
    } else {
      // Something else happened
      toast.error("An unexpected error occurred");
    }

    return Promise.reject(error);
  },
);

export default API;
