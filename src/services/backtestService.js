import { aiApi } from "./api";
import { supabase } from "./supabase";

export const INSTRUMENTS = [
    {
        group: "Forex",
        symbols: [
            "EURUSD", "GBPUSD", "USDJPY", "USDCHF", "USDCAD", "AUDUSD",
            "NZDUSD", "EURGBP", "EURJPY", "EURCHF", "EURAUD", "EURNZD",
            "EURCAD", "GBPJPY", "GBPCHF", "GBPAUD", "GBPCAD", "GBPNZD",
            "AUDJPY", "AUDCAD", "AUDCHF", "AUDNZD", "NZDJPY", "NZDCAD",
            "NZDCHF", "CADJPY", "CADCHF", "CHFJPY",
        ],
    },
    {
        group: "Indices",
        symbols: [
            "SPX500", "NAS100", "US30", "US2000", "GER40", "UK100",
            "FRA40", "EU50", "ESP35", "SWI20", "JP225", "HK50",
            "AUS200", "CN50", "VIX",
        ],
    },
    {
        group: "Commodities",
        symbols: [
            "XAUUSD", "XAGUSD", "XPTUSD", "XPDUSD", "USOIL", "UKOIL",
            "NATGAS", "COPPER", "CORN", "WHEAT", "SOYBEAN",
        ],
    },
    {
        group: "Crypto",
        symbols: [
            "BTCUSD", "ETHUSD", "SOLUSD", "XRPUSD", "DOGEUSD", "ADAUSD",
            "BNBUSD", "LTCUSD", "BCHUSD", "LINKUSD", "AVAXUSD", "DOTUSD",
            "MATICUSD", "NEARUSD", "APTUSD", "ARBUSD", "OPUSD", "SUIUSD",
            "TRXUSD", "PEPEUSD", "SHIBUSD",
        ],
    },
    {
        group: "Stocks",
        symbols: [
            "AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "META", "TSLA",
            "AMD", "NFLX", "INTC", "JPM", "V", "DIS", "BA", "KO", "PEP",
        ],
    },
];

export const SYMBOLS = INSTRUMENTS.flatMap((group) => group.symbols);

const SYMBOL_ALIASES = {
    GOLD: "XAUUSD",
    SILVER: "XAGUSD",
    PLATINUM: "XPTUSD",
    PALLADIUM: "XPDUSD",
    OIL: "USOIL",
    WTI: "USOIL",
    CRUDE: "USOIL",
    BRENT: "UKOIL",
    NATGAS: "NATGAS",
    GAS: "NATGAS",
    SPX: "SPX500",
    US500: "SPX500",
    NASDAQ: "NAS100",
    US100: "NAS100",
    DOW: "US30",
    DJI: "US30",
    DAX: "GER40",
    FTSE: "UK100",
    NIKKEI: "JP225",
    HSI: "HK50",
    ASX: "AUS200",
    BITCOIN: "BTCUSD",
    ETHEREUM: "ETHUSD",
};

export const TIMEFRAMES = ["1m", "5m", "15m", "30m", "1h", "4h", "1d"];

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

    // Explicit tokens such as 15m, m15, 4h, 1h, 1d.
    const explicit = [
        ["1m", /(?:^|[^a-z0-9])1m(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])m1(?:[^a-z0-9]|$)/],
        ["5m", /(?:^|[^a-z0-9])5m(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])m5(?:[^a-z0-9]|$)/],
        ["15m", /(?:^|[^a-z0-9])15m(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])m15(?:[^a-z0-9]|$)/],
        ["30m", /(?:^|[^a-z0-9])30m(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])m30(?:[^a-z0-9]|$)/],
        ["4h", /(?:^|[^a-z0-9])4h(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])h4(?:[^a-z0-9]|$)/],
        ["1h", /(?:^|[^a-z0-9])1h(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])h1(?:[^a-z0-9]|$)/],
        ["1d", /(?:^|[^a-z0-9])1d(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])d1(?:[^a-z0-9]|$)/],
    ];

    const foundExplicit = explicit
        .filter(([, pattern]) => pattern.test(text))
        .map(([timeframe]) => timeframe);

    if (foundExplicit.length) {
        // Prefer the finest found timeframe (usually the execution timeframe).
        return TIMEFRAMES.find((timeframe) => foundExplicit.includes(timeframe)) || "1h";
    }

    // Natural language such as "15 minute", "4 hour", "daily".
    const natural = [
        ["1m", /(?:^|[^0-9])1\s*(?:m|min|minute)/],
        ["5m", /(?:^|[^0-9])5\s*(?:m|min|minute)/],
        ["15m", /(?:^|[^0-9])15\s*(?:m|min|minute)/],
        ["30m", /(?:^|[^0-9])30\s*(?:m|min|minute)/],
        ["4h", /(?:^|[^0-9])4\s*(?:h|hr|hour)/],
        ["1h", /(?:^|[^0-9])1\s*(?:h|hr|hour)/],
        ["1d", /(?:^|[^0-9])1\s*(?:d|day)|daily/],
    ];

    const foundNatural = natural
        .filter(([, pattern]) => pattern.test(text))
        .map(([timeframe]) => timeframe);

    if (foundNatural.length) {
        return TIMEFRAMES.find((timeframe) => foundNatural.includes(timeframe)) || "1h";
    }

    return "1h";
}

export function inferBacktestConfig(executablePlan = {}) {
    return {
        symbol: detectSymbol(executablePlan),
        timeframe: detectTimeframe(executablePlan),
        initialCapital: 10000,
        riskPercent: 1,
        fresh: false,
    };
}

export async function runBacktest({
    description,
    executablePlan,
    symbol,
    timeframe,
    initialCapital,
    riskPercent,
    fresh,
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
            fresh: Boolean(fresh),
            useAI: true,
        },
        { timeout: 180000 }
    );

    return data;
}

export async function saveBacktestRun({ userId, strategyId, result, report }) {
    if (!userId || !strategyId || !result) return null;

    const payload = {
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
        report: report || null,
    };

    let { data, error } = await supabase
        .from("backtest_runs")
        .insert(payload)
        .select()
        .single();

    // Fallback for databases that have not applied migration 003 yet.
    if (error) {
        const legacyPayload = { ...payload };
        delete legacyPayload.report;
        const fallback = await supabase
            .from("backtest_runs")
            .insert(legacyPayload)
            .select()
            .single();
        data = fallback.data;
        error = fallback.error;
    }

    if (error) {
        // The table is optional; never block the backtest flow if it is missing.
        console.warn("Could not save backtest run:", error.message);
        return null;
    }

    return data;
}

export default {
    INSTRUMENTS,
    SYMBOLS,
    TIMEFRAMES,
    inferBacktestConfig,
    runBacktest,
    saveBacktestRun,
};
