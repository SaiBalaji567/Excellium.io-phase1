import { aiApi } from "./api";
import { supabase } from "./supabase";

const SYMBOLS = [
    "XAUUSD",
    "XAGUSD",
    "EURUSD",
    "GBPUSD",
    "USDJPY",
    "AUDUSD",
    "USDCAD",
    "USDCHF",
    "NZDUSD",
    "EURJPY",
    "GBPJPY",
    "EURGBP",
    "BTCUSD",
    "ETHUSD",
    "SOLUSD",
    "XRPUSD",
    "SPX500",
    "NAS100",
    "US30",
    "GER40",
    "UK100",
    "JP225",
];

const SYMBOL_ALIASES = {
    GOLD: "XAUUSD",
    SILVER: "XAGUSD",
    SPX: "SPX500",
    US500: "SPX500",
    NASDAQ: "NAS100",
    US100: "NAS100",
    DOW: "US30",
    DJI: "US30",
    DAX: "GER40",
    FTSE: "UK100",
    NIKKEI: "JP225",
    BITCOIN: "BTCUSD",
    ETHEREUM: "ETHUSD",
};

const TIMEFRAMES = ["15m", "30m", "1h", "4h", "1d"];

function detectSymbol(plan) {
    const text = `${plan?.instrument || ""} ${
        plan?.entry || ""
    }`.toUpperCase();
    const compact = text.replace(/[^A-Z0-9]/g, "");

    for (const symbol of SYMBOLS) {
        if (compact.includes(symbol)) return symbol;
    }

    for (const [alias, symbol] of Object.entries(SYMBOL_ALIASES)) {
        if (text.includes(alias)) return symbol;
    }

    return "XAUUSD";
}

function detectTimeframe(plan) {
    const text = `${plan?.timeframe || ""} ${plan?.entry || ""}`.toLowerCase();
    const patterns = [
        [/(?:^|[^0-9])15\s*(?:m|min|minute)|m15/, "15m"],
        [/(?:^|[^0-9])30\s*(?:m|min|minute)|m30/, "30m"],
        [/(?:^|[^0-9])4\s*(?:h|hr|hour)|h4|240\s*(?:m|min)/, "4h"],
        [/(?:^|[^0-9])1\s*(?:h|hr|hour)|h1|60\s*(?:m|min)/, "1h"],
        [/(?:^|[^0-9])1\s*(?:d|day)|daily|d1/, "1d"],
    ];

    const found = patterns
        .filter(([pattern]) => pattern.test(text))
        .map(([, timeframe]) => timeframe);

    if (!found.length) return "1h";

    // Prefer the execution timeframe when the plan includes a bias timeframe.
    return TIMEFRAMES.find((timeframe) => found.includes(timeframe)) || "1h";
}

export function inferBacktestConfig(executablePlan = {}) {
    return {
        symbol: detectSymbol(executablePlan),
        timeframe: detectTimeframe(executablePlan),
        initialCapital: 10000,
        riskPercent: 1,
    };
}

export async function runBacktest({
    description,
    executablePlan,
    symbol,
    timeframe,
    initialCapital,
    riskPercent,
}) {
    const { data } = await aiApi.post(
        "/ai/backtest",
        {
            description: description || "",
            executablePlan: executablePlan || {},
            symbol,
            timeframe,
            initialCapital,
            riskPercent,
            useAI: true,
        },
        { timeout: 180000 }
    );

    return data;
}

export async function saveBacktestRun({ userId, strategyId, result }) {
    if (!userId || !strategyId || !result) return null;

    const { data, error } = await supabase
        .from("backtest_runs")
        .insert({
            user_id: userId,
            strategy_id: strategyId,
            symbol: result.symbol || result.spec?.symbol,
            timeframe: result.timeframe || result.spec?.timeframe,
            data_source: result.dataSource || null,
            spec: result.spec || {},
            metrics: result.metrics || {},
            equity_curve: result.equityCurve || [],
            drawdown_curve: result.drawdownCurve || [],
            monthly_returns: result.monthlyReturns || [],
            trades: result.trades || [],
        })
        .select()
        .single();

    if (error) {
        // The table is optional; never block the backtest flow if it is missing.
        console.warn("Could not save backtest run:", error.message);
        return null;
    }

    return data;
}

export default {
    inferBacktestConfig,
    runBacktest,
    saveBacktestRun,
};
