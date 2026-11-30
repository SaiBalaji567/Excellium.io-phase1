import axios from "axios";

const API_BASE_URL =
    import.meta.env.EXCELLIUM_API_BASE_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8000";
const AI_BASE_URL =
    import.meta.env.EXCELLIUM_AI_BASE_URL ||
    import.meta.env.VITE_AI_BASE_URL ||
    "http://localhost:8001";

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { "Content-Type": "application/json" },
});

export const aiApi = axios.create({
    baseURL: AI_BASE_URL,
    headers: { "Content-Type": "application/json" },
});

export function getToken() {
    return localStorage.getItem("excellium_token");
}

export function setToken(token) {
    if (token) localStorage.setItem("excellium_token", token);
    else localStorage.removeItem("excellium_token");
}

api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});