import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_URL || "";
export const API_BASE_URL = rawBaseUrl.trim().replace(/\/+$/, "");

// Keep bearer token in memory only (never localStorage) as a fallback
// for browsers that block third-party cookies across Vercel <-> Render.
let inMemoryToken = null;

export const setAuthToken = (token) => {
  inMemoryToken = typeof token === "string" && token.trim() ? token.trim() : null;
};

export const getAuthToken = () => inMemoryToken;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (inMemoryToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  config.headers = config.headers || {};
  config.headers["X-Requested-With"] = "XMLHttpRequest";
  return config;
});

export default api;
