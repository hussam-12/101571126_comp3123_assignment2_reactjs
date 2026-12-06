import axios from "axios";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const axiosClient = axios.create({ baseURL: API_BASE_URL + "/api/v1", timeout: 15000 });

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
}, (error) => Promise.reject(error));

axiosClient.interceptors.response.use((response) => response, (error) => {
  if (!error.response) return Promise.reject({ status: 0, message: "Unable to reach the server. Please check that the backend is running." });
  const { status, data } = error.response;
  if (status === 401 && !error.config?.url?.includes("/user/login")) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    if (window.location.pathname !== "/login") window.location.replace("/login?expired=1");
  }
  const friendlyMessage = status === 429
    ? data?.message || "Too many requests. Please wait a moment and try again."
    : data?.message || "An unexpected error occurred.";
  return Promise.reject({ status, message: friendlyMessage, errors: data?.errors || [] });
});

export const getImageUrl = (p) => !p ? "" : p.startsWith("http") ? p : API_BASE_URL + p;
export default axiosClient;
