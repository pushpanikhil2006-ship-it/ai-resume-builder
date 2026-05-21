import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5001/api";
const baseURL = apiUrl.endsWith("/api") ? apiUrl : `${apiUrl}/api`;

const http = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default http;
