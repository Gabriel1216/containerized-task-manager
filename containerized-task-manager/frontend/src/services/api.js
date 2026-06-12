import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "",
  timeout: 10000,
});

// Attach JWT on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle auth expiry globally
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────
export const register = (data) => api.post("/api/auth/register", data);
export const login    = (data) => api.post("/api/auth/login", data);
export const getMe    = ()     => api.get("/api/auth/me");

// ── Tasks ─────────────────────────────────────────────────────────
export const getTasks    = (params) => api.get("/api/tasks", { params });
export const getTask     = (id)     => api.get(`/api/tasks/${id}`);
export const createTask  = (data)   => api.post("/api/tasks", data);
export const updateTask  = (id, d)  => api.patch(`/api/tasks/${id}`, d);
export const deleteTask  = (id)     => api.delete(`/api/tasks/${id}`);
export const getStats    = ()       => api.get("/api/tasks/stats/summary");

export default api;
