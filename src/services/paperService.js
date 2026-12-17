import { aiApi, dedupePromise, getErrorMessage } from "./api";
import { supabase } from "./supabase";

async function authHeaders() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;

    const token = data?.session?.access_token;
    if (!token) {
        throw new Error("Sign in again to control paper trading.");
    }
    return { Authorization: `Bearer ${token}` };
}

async function post(path, body) {
    const headers = await authHeaders();
    try {
        const { data } = await aiApi.post(path, body || {}, {
            headers,
            timeout: 90000,
        });
        return data;
    } catch (error) {
        throw new Error(getErrorMessage(error) || "Paper trading request failed.", {
            cause: error,
        });
    }
}

export async function getPaperEngineHealth() {
    return dedupePromise("paper-engine-health", async () => {
        try {
            const { data } = await aiApi.get("/paper/health", { timeout: 12000 });
            return data;
        } catch (error) {
            console.error("Paper engine health check failed:", error);
            return null;
        }
    });
}

export function deployPaperStrategy({
    strategyId,
    spec,
    symbol,
    timeframe,
    initialCapital,
    description,
    restart = false,
}) {
    return post("/paper/deploy", {
        strategy_id: strategyId,
        spec,
        symbol,
        timeframe,
        initialCapital,
        description,
        restart,
    });
}

export function pausePaperAccount(accountId) {
    return post(`/paper/accounts/${accountId}/pause`);
}

export function resumePaperAccount(accountId) {
    return post(`/paper/accounts/${accountId}/resume`);
}

export function stopPaperAccount(accountId) {
    return post(`/paper/accounts/${accountId}/stop`);
}

export function closePaperPosition(accountId) {
    return post(`/paper/accounts/${accountId}/close`);
}

export function runPaperOnce() {
    return post("/paper/run-once");
}

export async function loadPaperAccounts(userId) {
    if (!userId) return { data: [], error: null };
    const { data, error } = await supabase
        .from("paper_accounts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
    return { data: data || [], error };
}

export async function loadPaperTrades(userId, limit = 100) {
    if (!userId) return { data: [], error: null };
    const { data, error } = await supabase
        .from("paper_trades")
        .select("*")
        .eq("user_id", userId)
        .order("opened_at", { ascending: false })
        .limit(limit);
    return { data: data || [], error };
}

export async function loadLatestBacktests(userId, limit = 200) {
    if (!userId) return { data: [], error: null };
    const { data, error } = await supabase
        .from("backtest_runs")
        .select("strategy_id,spec,symbol,timeframe,created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit);
    return { data: data || [], error };
}

export function isMissingPaperTables(error) {
    if (!error) return false;
    const text = `${error.code || ""} ${error.message || ""}`.toLowerCase();
    return (
        text.includes("42p01") ||
        text.includes("pgrst205") ||
        (text.includes("paper_accounts") && text.includes("not find")) ||
        (text.includes("paper_trades") && text.includes("not find")) ||
        text.includes("does not exist")
    );
}
