import axios from "axios";

import { supabase } from "./supabase";

const API_BASE_URL =
    import.meta.env.EXCELLIUM_API_BASE_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8000";
const AI_BASE_URL =
    import.meta.env.EXCELLIUM_AI_BASE_URL ||
    import.meta.env.VITE_AI_BASE_URL ||
    "http://localhost:8001";

const DEFAULT_TIMEOUTS = {
    api: 15000,
    ai: 120000,
};
const MAX_RETRIES = 2;
const BREAKER_THRESHOLD = 5;
const BREAKER_COOLDOWN_MS = 20000;
const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);
const IDEMPOTENT_METHODS = new Set(["get", "head", "options"]);

const deduped = new Map();
const breakers = new Map();

export class ApiError extends Error {
    constructor(message, options = {}) {
        super(message, options.cause ? { cause: options.cause } : undefined);
        this.name = "ApiError";
        this.status = options.status ?? null;
        this.detail = options.detail ?? message;
        this.retryAfter = options.retryAfter ?? null;
        this.code = options.code ?? null;
        this.response = options.response ?? null;
        this.config = options.config ?? null;
    }
}

export function getErrorMessage(error) {
    if (!error) return "Request failed.";
    return error.detail || error.message || "Request failed.";
}

function isBrowser() {
    return typeof window !== "undefined";
}

async function getAccessToken() {
    if (!isBrowser()) return null;
    try {
        const { data } = await supabase.auth.getSession();
        return data?.session?.access_token || null;
    } catch (error) {
        console.warn("Could not read Supabase session for API request:", error);
        return null;
    }
}

async function attachAuth(config) {
    if (config.url?.includes("/health")) return config;

    const headers = config.headers || {};
    const existing =
        headers.Authorization ||
        (typeof headers.get === "function" ? headers.get("Authorization") : null);
    if (existing) return config;

    const token = await getAccessToken();
    if (!token) return config;

    if (typeof headers.set === "function") {
        headers.set("Authorization", `Bearer ${token}`);
    } else {
        config.headers = { ...headers, Authorization: `Bearer ${token}` };
    }
    return config;
}

function retryAfterMs(error) {
    const value = error?.retryAfter ?? error?.response?.headers?.["retry-after"];
    if (value === undefined || value === null || value === "") return null;

    const seconds = Number(value);
    if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);

    const date = Date.parse(String(value));
    if (Number.isFinite(date)) return Math.max(0, date - Date.now());
    return null;
}

function normalizeError(error) {
    if (error instanceof ApiError) return error;

    const response = error?.response || null;
    const data = response?.data;
    const detail =
        (typeof data === "string" && data) ||
        data?.detail ||
        data?.message ||
        data?.error ||
        error?.message ||
        "Request failed.";

    const status =
        response?.status ||
        (error?.code === "ECONNABORTED" ? 408 : null);

    return new ApiError(String(detail), {
        status,
        detail: String(detail),
        retryAfter: retryAfterMs({ response }),
        code: error?.code || null,
        response,
        config: error?.config || null,
        cause: error,
    });
}

function isRetryable(error) {
    if (!error?.status) return true; // network / timeout errors
    return RETRYABLE_STATUS.has(error.status);
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function breakerFor(client) {
    if (!breakers.has(client)) {
        breakers.set(client, {
            failures: 0,
            openUntil: 0,
            probing: false,
        });
    }
    return breakers.get(client);
}

async function checkBreaker(client) {
    const breaker = breakerFor(client);
    const now = Date.now();

    if (breaker.openUntil && now >= breaker.openUntil) {
        breaker.openUntil = 0;
        breaker.probing = true;
    }

    if (breaker.openUntil) {
        throw new ApiError(
            `${client === "ai" ? "AI service" : "Server"} is temporarily busy. Try again shortly.`,
            { status: 503, code: "CIRCUIT_OPEN", retryAfter: breaker.openUntil - now }
        );
    }

    if (breaker.probing && client === "ai") {
        throw new ApiError("AI service is reconnecting. Try again in a moment.", {
            status: 503,
            code: "CIRCUIT_PROBE",
        });
    }
}

function recordSuccess(client) {
    const breaker = breakerFor(client);
    breaker.failures = 0;
    breaker.openUntil = 0;
    breaker.probing = false;
}

function recordFailure(client, error) {
    if (!isRetryable(error)) return;

    const breaker = breakerFor(client);
    breaker.failures += 1;
    if (breaker.probing || breaker.failures >= BREAKER_THRESHOLD) {
        breaker.openUntil = Date.now() + BREAKER_COOLDOWN_MS;
        breaker.probing = false;
    }
}

function installGuards(client, name) {
    client.defaults.timeout = DEFAULT_TIMEOUTS[name];

    client.interceptors.request.use(async (config) => {
        config.clientName = name;
        await checkBreaker(name);
        return attachAuth(config);
    });

    client.interceptors.response.use(
        (response) => {
            recordSuccess(name);
            return response;
        },
        async (error) => {
            const config = error?.config || {};
            const normalized = normalizeError(error);
            recordFailure(name, normalized);

            const method = String(config.method || "").toLowerCase();
            const attempt = Number(config.__retryAttempt || 0);

            if (
                isRetryable(normalized) &&
                IDEMPOTENT_METHODS.has(method) &&
                attempt < MAX_RETRIES
            ) {
                config.__retryAttempt = attempt + 1;
                const backoff = 300 * 2 ** attempt + Math.random() * 200;
                const delay = Math.min(retryAfterMs(normalized) ?? backoff, 8000);
                await sleep(delay);
                await checkBreaker(name);
                return client.request(config);
            }

            return Promise.reject(normalized);
        }
    );
}

export function dedupePromise(key, factory) {
    if (!key) return Promise.resolve().then(factory);
    if (deduped.has(key)) return deduped.get(key);

    const promise = Promise.resolve()
        .then(factory)
        .finally(() => deduped.delete(key));
    deduped.set(key, promise);
    return promise;
}

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { "Content-Type": "application/json" },
});

export const aiApi = axios.create({
    baseURL: AI_BASE_URL,
    headers: { "Content-Type": "application/json" },
});

installGuards(api, "api");
installGuards(aiApi, "ai");
