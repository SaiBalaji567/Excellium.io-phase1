import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Play, RefreshCw } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import { analyzePerformance } from "../../../services/aiService";
import {
    INSTRUMENTS,
    inferBacktestConfig,
    runBacktest,
    saveBacktestRun,
} from "../../../services/backtestService";

const RUN_STEPS = [
    "Compiling the strategy into a proxy model",
    "Requesting historical market data",
    "Validating candle quality and coverage",
    "Running trade-by-trade simulation",
    "Calculating risk and performance metrics",
    "Building the performance report",
];

const SOURCE_LABELS = {
    yahoo: "Yahoo Finance",
    binance: "Binance",
    twelvedata: "Twelve Data",
};

function buildLinePath(values, width, height, padding = 10) {
    if (!values.length) return "";

    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const usableHeight = height - padding * 2;

    return values
        .map((value, index) => {
            const x =
                values.length === 1
                    ? width / 2
                    : (index / (values.length - 1)) * width;
            const y =
                padding + (1 - (value - min) / span) * usableHeight;

            return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
        })
        .join(" ");
}

function formatPct(value, digits = 2) {
    const number = Number(value || 0);
    return `${number >= 0 ? "+" : ""}${number.toFixed(digits)}%`;
}

function formatMagnitudePct(value, digits = 2) {
    return `${Math.abs(Number(value || 0)).toFixed(digits)}%`;
}

function formatR(value) {
    const number = Number(value || 0);
    return `${number >= 0 ? "+" : ""}${number.toFixed(2)}R`;
}

function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    }).format(Number(value || 0));
}

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatDateTime(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatAge(seconds) {
    if (seconds === null || seconds === undefined) return "—";
    const value = Number(seconds);
    if (!Number.isFinite(value) || value < 0) return "—";
    if (value < 90) return `${Math.round(value)}s ago`;
    if (value < 5400) return `${Math.round(value / 60)}m ago`;
    if (value < 172800) return `${Math.round(value / 3600)}h ago`;
    return `${Math.round(value / 86400)}d ago`;
}

const VERDICT_STYLES = {
    promising: "border-[var(--green-tint-40)] bg-[var(--green-tint)] text-[var(--green-ink)]",
    mixed: "border-yellow-500/40 bg-yellow-500/10 text-yellow-300",
    weak: "border-red-500/40 bg-red-500/10 text-red-300",
    insufficient_data: "border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-secondary)]",
};

function highlightTone(tone) {
    if (tone === "positive") return "text-[var(--green-ink)]";
    if (tone === "negative") return "text-red-400";
    if (tone === "warning") return "text-yellow-400";
    return "text-[var(--text-primary)]";
}

function describeEntry(entry) {
    if (!entry) return "—";
    switch (entry.type) {
        case "ema_cross":
            return `EMA ${entry.fast} / ${entry.slow} crossover`;
        case "breakout":
            return `${entry.lookback}-bar breakout`;
        case "rsi":
            return `RSI ${entry.period} (${entry.oversold}/${entry.overbought})`;
        case "price_vs_ma":
            return `Price vs SMA ${entry.maPeriod} (${entry.side})`;
        case "always":
            return "Always in market";
        default:
            return entry.type;
    }
}

function describeFilters(filters = []) {
    if (!filters.length) return "None";
    return filters
        .map((filter) => {
            if (filter.type === "price_vs_ma") {
                return `Price ${filter.side} SMA ${filter.maPeriod}`;
            }
            if (filter.type === "ema_trend") {
                return `EMA ${filter.fast} > EMA ${filter.slow}`;
            }
            if (filter.type === "rsi") {
                return `RSI ${filter.period} guard`;
            }
            return filter.type;
        })
        .join(" · ");
}

function Metric({ label, value, tone = "neutral" }) {
    const toneClass =
        tone === "positive"
            ? "text-[var(--green-ink)]"
            : tone === "negative"
                ? "text-red-400"
                : tone === "warning"
                    ? "text-yellow-400"
                    : "text-[var(--text-primary)]";

    return (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)] p-5">
            <p className="text-sm text-[var(--text-muted)]">{label}</p>
            <p className={`mt-2 text-2xl font-semibold ${toneClass}`}>
                {value}
            </p>
        </div>
    );
}

function ConfigCard({ config, onChange, onRun, running }) {
    return (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/60 p-6 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-medium text-[var(--text-primary)]">
                        Backtest Settings
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                        Real candles from Yahoo Finance (1m–1d), with Binance and
                        Twelve Data fallbacks. Covers forex, indices,
                        commodities, crypto and stocks.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onRun}
                    disabled={running}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--green)] px-5 py-3 text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {running ? (
                        <RefreshCw size={16} className="animate-spin" />
                    ) : (
                        <Play size={16} />
                    )}
                    {running ? "Running..." : "Run backtest"}
                </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-sm text-[var(--text-secondary)]">
                    Symbol
                    <input
                        type="text"
                        list="backtest-symbols"
                        value={config.symbol}
                        disabled={running}
                        onChange={(event) =>
                            onChange("symbol", event.target.value.toUpperCase())
                        }
                        placeholder="XAUUSD"
                        className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm uppercase text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--green)] disabled:opacity-60"
                    />
                    <datalist id="backtest-symbols">
                        {INSTRUMENTS.flatMap((group) => group.symbols).map(
                            (symbol) => (
                                <option key={symbol} value={symbol} />
                            )
                        )}
                    </datalist>
                </label>

                <label className="text-sm text-[var(--text-secondary)]">
                    Timeframe
                    <select
                        value={config.timeframe}
                        disabled={running}
                        onChange={(event) =>
                            onChange("timeframe", event.target.value)
                        }
                        className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--green)] disabled:opacity-60"
                    >
                        <option value="1m">1 minute</option>
                        <option value="5m">5 minutes</option>
                        <option value="15m">15 minutes</option>
                        <option value="30m">30 minutes</option>
                        <option value="1h">1 hour</option>
                        <option value="4h">4 hours</option>
                        <option value="1d">1 day</option>
                    </select>
                </label>

                <label className="text-sm text-[var(--text-secondary)]">
                    Initial capital (USD)
                    <input
                        type="number"
                        min="100"
                        step="100"
                        value={config.initialCapital}
                        disabled={running}
                        onChange={(event) =>
                            onChange(
                                "initialCapital",
                                Number(event.target.value)
                            )
                        }
                        className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--green)] disabled:opacity-60"
                    />
                </label>

                <label className="text-sm text-[var(--text-secondary)]">
                    Risk per trade (%)
                    <input
                        type="number"
                        min="0.1"
                        max="10"
                        step="0.1"
                        value={config.riskPercent}
                        disabled={running}
                        onChange={(event) =>
                            onChange("riskPercent", Number(event.target.value))
                        }
                        className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--green)] disabled:opacity-60"
                    />
                </label>
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm text-[var(--text-secondary)]">
                <input
                    type="checkbox"
                    checked={Boolean(config.fresh)}
                    disabled={running}
                    onChange={(event) =>
                        onChange("fresh", event.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--green)]"
                />
                Bypass cache and pull the latest available bars now
            </label>
        </div>
    );
}

function ProgressPanel({ currentStep }) {
    const progress = ((currentStep + 1) / RUN_STEPS.length) * 100;

    return (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)] p-10">
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                Historical Validation
            </h2>

            <p className="mt-3 text-[var(--text-secondary)]">
                Fetching real historical candles and running the strategy
                simulation.
            </p>

            <div className="mt-10">
                <div className="mb-4 flex justify-between text-sm text-[var(--text-secondary)]">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-[var(--bg-primary)]">
                    <div
                        className="h-full rounded-full bg-[var(--green)] transition-all duration-700"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            <div className="mt-10 space-y-5">
                {RUN_STEPS.map((step, index) => {
                    const done = index < currentStep;
                    const active = index === currentStep;

                    return (
                        <div key={step} className="flex items-center gap-4">
                            <span
                                className={
                                    done
                                        ? "text-[var(--green-ink)]"
                                        : active
                                            ? "text-yellow-400"
                                            : "text-[var(--text-muted)]"
                                }
                            >
                                {done ? "✓" : active ? "⟳" : "○"}
                            </span>

                            <span
                                className={
                                    done
                                        ? "text-[var(--green-ink)]"
                                        : active
                                            ? "text-[var(--text-primary)]"
                                            : "text-[var(--text-muted)]"
                                }
                            >
                                {step}
                            </span>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

function ErrorPanel({ error, onRetry }) {
    return (
        <section className="rounded-3xl border border-red-500/30 bg-red-500/5 p-5 sm:p-8">
            <div className="flex items-start gap-4">
                <AlertTriangle className="mt-1 text-red-400" size={22} />
                <div>
                    <h2 className="text-xl font-semibold text-red-300">
                        Backtest could not run
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-red-200/80">
                        {error}
                    </p>
                    <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">
                        Try a supported symbol such as XAUUSD, EURUSD, BTCUSD,
                        SPX500 or NAS100, or change the timeframe. If the data
                        provider is rate-limited, add a Twelve Data key to the
                        Render environment and redeploy.
                    </p>
                    <button
                        type="button"
                        onClick={onRetry}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl border border-red-400/40 px-5 py-3 text-sm font-medium text-red-200 transition-colors hover:bg-red-500/10"
                    >
                        <RefreshCw size={16} />
                        Retry backtest
                    </button>
                </div>
            </div>
        </section>
    );
}

function PerformanceReport({ result, analysis, report, analysisLoading, onRerun }) {
    const metrics = result.metrics || {};
    const spec = result.spec || {};
    const equityValues = (result.equityCurve || []).map((point) =>
        Number(point.equity)
    );
    const drawdownValues = (result.drawdownCurve || []).map((point) =>
        Number(point.value)
    );
    const equityPath = buildLinePath(equityValues, 700, 240);
    const drawdownPath = buildLinePath(drawdownValues, 700, 180);

    const monthly = (result.monthlyReturns || []).slice(-24);
    const maxMonthly = Math.max(
        1,
        ...monthly.map((item) => Math.abs(Number(item.returnPct || 0)))
    );

    const trades = (result.trades || []).slice(-12).reverse();
    const sourceLabel =
        SOURCE_LABELS[result.dataSource] || result.dataSource || "market data";

    return (
        <section className="space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                        Performance Report
                    </h2>
                    <p className="mt-2 text-[var(--text-secondary)]">
                        {result.symbol} · {result.timeframe} ·{" "}
                        {SOURCE_LABELS[result.dataSource] || result.dataSource}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onRerun}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--green)] hover:text-[var(--green-ink)]"
                >
                    <RefreshCw size={16} />
                    Re-run
                </button>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/60 px-6 py-4 text-sm text-[var(--text-muted)]">
                <div className="flex flex-wrap gap-x-8 gap-y-2">
                    <span>
                        Provider:{" "}
                        <span className="text-[var(--text-secondary)]">
                            {sourceLabel} ({result.providerSymbol})
                        </span>
                    </span>
                    <span>
                        Candles:{" "}
                        <span className="text-[var(--text-secondary)]">
                            {result.barCount?.toLocaleString?.() ??
                                result.barCount}
                        </span>
                    </span>
                    <span>
                        Period:{" "}
                        <span className="text-[var(--text-secondary)]">
                            {formatDate(result.period?.from)} →{" "}
                            {formatDate(result.period?.to)}
                        </span>
                    </span>
                    <span>
                        Capital:{" "}
                        <span className="text-[var(--text-secondary)]">
                            {formatCurrency(metrics.initialCapital)}
                        </span>
                    </span>
                    <span>
                        Latest bar:{" "}
                        <span className="text-[var(--text-secondary)]">
                            {formatDateTime(result.period?.to)} (
                            {formatAge(result.lastBarAgeSeconds)})
                        </span>
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
                <Metric
                    label="Net Return"
                    value={formatPct(metrics.netReturnPct)}
                    tone={
                        Number(metrics.netReturnPct) >= 0
                            ? "positive"
                            : "negative"
                    }
                />
                <Metric
                    label="Win Rate"
                    value={`${Number(metrics.winRate || 0).toFixed(1)}%`}
                    tone={Number(metrics.winRate) >= 50 ? "positive" : "neutral"}
                />
                <Metric
                    label="Profit Factor"
                    value={
                        Number(metrics.profitFactor) >= 99
                            ? "∞"
                            : Number(metrics.profitFactor || 0).toFixed(2)
                    }
                    tone={
                        Number(metrics.profitFactor) > 1.5
                            ? "positive"
                            : Number(metrics.profitFactor) > 1
                                ? "neutral"
                                : "negative"
                    }
                />
                <Metric
                    label="Max Drawdown"
                    value={formatMagnitudePct(metrics.maxDrawdownPct)}
                    tone="warning"
                />
                <Metric
                    label="Sharpe Ratio"
                    value={Number(metrics.sharpe || 0).toFixed(2)}
                    tone={
                        Number(metrics.sharpe) > 1
                            ? "positive"
                            : Number(metrics.sharpe) > 0
                                ? "neutral"
                                : "negative"
                    }
                />
                <Metric
                    label="Total Trades"
                    value={Number(metrics.totalTrades || 0).toLocaleString()}
                />
                <Metric
                    label="Expectancy"
                    value={formatR(metrics.expectancyR)}
                    tone={
                        Number(metrics.expectancyR) >= 0
                            ? "positive"
                            : "negative"
                    }
                />
                <Metric
                    label="Avg. Trade"
                    value={formatPct(metrics.avgTradePct)}
                    tone={
                        Number(metrics.avgTradePct) >= 0
                            ? "positive"
                            : "negative"
                    }
                />
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)] p-6">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-medium text-[var(--text-primary)]">
                            Equity Curve
                        </h3>
                        <p className="mt-1 text-sm text-[var(--text-muted)]">
                            Simulated cumulative equity using{" "}
                            {formatCurrency(metrics.initialCapital)} starting
                            capital
                        </p>
                    </div>
                    <div className="text-right text-sm">
                        <p className="text-[var(--text-muted)]">Final equity</p>
                        <p className="font-semibold text-[var(--green-ink)]">
                            {formatCurrency(metrics.finalEquity)}
                        </p>
                    </div>
                </div>

                {equityPath ? (
                    <svg
                        viewBox="0 0 700 240"
                        className="h-auto w-full"
                        role="img"
                        aria-label="Equity curve from the backtest"
                    >
                        {[40, 120, 200].map((y) => (
                            <line
                                key={y}
                                x1="0"
                                y1={y}
                                x2="700"
                                y2={y}
                                stroke="currentColor"
                                opacity="0.08"
                            />
                        ))}
                        <path
                            d={equityPath}
                            fill="none"
                            stroke="var(--green)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                ) : (
                    <p className="text-sm text-[var(--text-muted)]">
                        No equity data returned.
                    </p>
                )}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)] p-6">
                <div className="mb-5">
                    <h3 className="text-lg font-medium text-[var(--text-primary)]">
                        Drawdown Curve
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                        Peak-to-trough decline during the backtest
                    </p>
                </div>

                {drawdownPath ? (
                    <svg
                        viewBox="0 0 700 180"
                        className="h-auto w-full"
                        role="img"
                        aria-label="Drawdown curve from the backtest"
                    >
                        {[30, 90, 150].map((y) => (
                            <line
                                key={y}
                                x1="0"
                                y1={y}
                                x2="700"
                                y2={y}
                                stroke="currentColor"
                                opacity="0.08"
                            />
                        ))}
                        <path
                            d={drawdownPath}
                            fill="none"
                            stroke="var(--text-secondary)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                ) : (
                    <p className="text-sm text-[var(--text-muted)]">
                        No drawdown data returned.
                    </p>
                )}
            </div>

            {monthly.length > 0 && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)] p-6">
                    <div className="mb-6">
                        <h3 className="text-lg font-medium text-[var(--text-primary)]">
                            Monthly Returns
                        </h3>
                        <p className="mt-1 text-sm text-[var(--text-muted)]">
                            Simulated monthly performance distribution
                        </p>
                    </div>

                    <div className="flex gap-3 overflow-x-auto pb-2">
                        {monthly.map((item) => {
                            const value = Number(item.returnPct || 0);
                            const height = Math.max(
                                8,
                                (Math.abs(value) / maxMonthly) * 100
                            );

                            return (
                                <div
                                    key={item.month}
                                    className="flex min-w-[42px] flex-col items-center gap-2"
                                >
                                    <div className="flex h-32 items-end">
                                        <div
                                            className="w-5 rounded-t-md"
                                            style={{
                                                height: `${height}%`,
                                                backgroundColor:
                                                    value >= 0
                                                        ? "var(--green)"
                                                        : "rgb(248 113 113)",
                                                opacity:
                                                    value >= 0 ? 1 : 0.75,
                                            }}
                                        />
                                    </div>
                                    <span className="text-[10px] text-[var(--text-muted)]">
                                        {item.month?.slice(2)}
                                    </span>
                                    <span
                                        className={
                                            value >= 0
                                                ? "text-[10px] text-[var(--green-ink)]"
                                                : "text-[10px] text-red-400"
                                        }
                                    >
                                        {value > 0 ? "+" : ""}
                                        {value.toFixed(1)}%
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)] p-6">
                <div className="mb-5">
                    <h3 className="text-lg font-medium text-[var(--text-primary)]">
                        Backtest Model
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                        The natural-language strategy was translated into the
                        following executable proxy rules.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                            Entry
                        </p>
                        <p className="mt-2 text-sm text-[var(--text-secondary)]">
                            {describeEntry(spec.entry)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                            Filters
                        </p>
                        <p className="mt-2 text-sm text-[var(--text-secondary)]">
                            {describeFilters(spec.filters)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                            Direction
                        </p>
                        <p className="mt-2 text-sm capitalize text-[var(--text-secondary)]">
                            {spec.direction || "both"}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                            Stop loss
                        </p>
                        <p className="mt-2 text-sm text-[var(--text-secondary)]">
                            {spec.exit?.stopType === "percent"
                                ? `${spec.exit?.stopValue}% of entry`
                                : `${spec.exit?.stopValue} × ATR(${spec.exit?.atrPeriod})`}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                            Take profit
                        </p>
                        <p className="mt-2 text-sm text-[var(--text-secondary)]">
                            {spec.exit?.takeProfitR}R
                        </p>
                    </div>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                            Risk / trade
                        </p>
                        <p className="mt-2 text-sm text-[var(--text-secondary)]">
                            {spec.riskPercent}% · max{" "}
                            {spec.maxTradesPerDay || "unlimited"} trades/day
                        </p>
                    </div>
                </div>

                <p className="mt-6 border-t border-[var(--border)] pt-5 text-sm leading-7 text-[var(--text-muted)]">
                    {result.notes ||
                        "This is a proxy backtest using OHLC data, not a live execution of the original strategy."}
                </p>
            </div>

            {trades.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]">
                    <div className="border-b border-[var(--border)] px-6 py-5">
                        <h3 className="text-lg font-medium text-[var(--text-primary)]">
                            Recent Trades
                        </h3>
                        <p className="mt-1 text-sm text-[var(--text-muted)]">
                            Last {trades.length} simulated trades
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                                <tr className="border-b border-[var(--border)]">
                                    <th className="px-6 py-4">Exit date</th>
                                    <th className="px-6 py-4">Side</th>
                                    <th className="px-6 py-4">Entry</th>
                                    <th className="px-6 py-4">Exit</th>
                                    <th className="px-6 py-4">R</th>
                                    <th className="px-6 py-4">P&amp;L</th>
                                    <th className="px-6 py-4">Reason</th>
                                </tr>
                            </thead>
                            <tbody>
                                {trades.map((trade) => (
                                    <tr
                                        key={`${trade.id}-${trade.exitTime}`}
                                        className="border-b border-[var(--border)]/60 last:border-0"
                                    >
                                        <td className="px-6 py-4 text-[var(--text-secondary)]">
                                            {formatDate(trade.exitTime)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={
                                                    trade.direction === "long"
                                                        ? "rounded-full bg-[var(--green-tint)] px-3 py-1 text-xs font-medium text-[var(--green-ink)]"
                                                        : "rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400"
                                                }
                                            >
                                                {trade.direction}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-[var(--text-secondary)]">
                                            {Number(trade.entryPrice).toFixed(
                                                Number(trade.entryPrice) > 20
                                                    ? 2
                                                    : 5
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-[var(--text-secondary)]">
                                            {Number(trade.exitPrice).toFixed(
                                                Number(trade.exitPrice) > 20
                                                    ? 2
                                                    : 5
                                            )}
                                        </td>
                                        <td
                                            className={
                                                Number(trade.rMultiple) >= 0
                                                    ? "px-6 py-4 text-[var(--green-ink)]"
                                                    : "px-6 py-4 text-red-400"
                                            }
                                        >
                                            {formatR(trade.rMultiple)}
                                        </td>
                                        <td
                                            className={
                                                Number(trade.pnl) >= 0
                                                    ? "px-6 py-4 text-[var(--green-ink)]"
                                                    : "px-6 py-4 text-red-400"
                                            }
                                        >
                                            {formatCurrency(trade.pnl)}
                                        </td>
                                        <td className="px-6 py-4 capitalize text-[var(--text-muted)]">
                                            {String(
                                                trade.exitReason || "—"
                                            ).replaceAll("_", " ")}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {(result.warnings || []).length > 0 && (
                <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-6">
                    <div className="flex items-start gap-3">
                        <AlertTriangle
                            className="mt-0.5 text-yellow-400"
                            size={20}
                        />
                        <div>
                            <h3 className="text-base font-medium text-yellow-300">
                                Backtest approximations
                            </h3>
                            <ul className="mt-3 space-y-2 text-sm leading-6 text-yellow-100/70">
                                {result.warnings.map((warning) => (
                                    <li key={warning}>• {warning}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            <div className="rounded-2xl border border-[var(--green-tint-20)] bg-[var(--green-tint-soft)] p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
                            Performance Report
                        </p>
                        <h3 className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
                            {report?.headline || "Backtest Analysis"}
                        </h3>
                    </div>

                    {report?.verdict && (
                        <span
                            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
                                VERDICT_STYLES[report.verdict] ||
                                VERDICT_STYLES.insufficient_data
                            }`}
                        >
                            {report.verdictLabel}
                        </span>
                    )}
                </div>

                {report?.highlights?.length > 0 && (
                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {report.highlights.map((item) => (
                            <div
                                key={item.label}
                                className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3"
                            >
                                <p className="text-xs text-[var(--text-muted)]">
                                    {item.label}
                                </p>
                                <p
                                    className={`mt-1 text-lg font-semibold ${highlightTone(
                                        item.tone
                                    )}`}
                                >
                                    {item.value}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                <p className="mt-5 whitespace-pre-line leading-8 text-[var(--text-secondary)]">
                    {analysisLoading
                        ? "Generating the report from the backtest results..."
                        : analysis || report?.summary || result.summary}
                </p>

                {report && (
                    <div className="mt-6 grid gap-6 md:grid-cols-2">
                        <div>
                            <h4 className="text-sm font-semibold text-[var(--green-ink)]">
                                What worked
                            </h4>
                            {report.strengths?.length ? (
                                <ul className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-secondary)]">
                                    {report.strengths.map((item) => (
                                        <li key={item}>• {item}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-3 text-sm text-[var(--text-muted)]">
                                    No clear strengths detected in this sample.
                                </p>
                            )}
                        </div>

                        <div>
                            <h4 className="text-sm font-semibold text-red-300">
                                What needs work
                            </h4>
                            {report.weaknesses?.length ? (
                                <ul className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-secondary)]">
                                    {report.weaknesses.map((item) => (
                                        <li key={item}>• {item}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-3 text-sm text-[var(--text-muted)]">
                                    No major weaknesses flagged.
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {report?.riskAssessment && (
                    <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-4">
                        <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                            Risk assessment
                        </h4>
                        <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                            {report.riskAssessment}
                        </p>
                    </div>
                )}

                {report?.recommendations?.length > 0 && (
                    <div className="mt-6">
                        <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                            Recommendations
                        </h4>
                        <ul className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-secondary)]">
                            {report.recommendations.map((item) => (
                                <li key={item}>• {item}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <p className="mt-5 text-xs leading-6 text-[var(--text-muted)]">
                    This report is generated from the simulated backtest results
                    above. The figures come from a proxy backtest on historical
                    OHLC data — they are not live, broker-executed, or
                    independently validated trading performance.
                </p>
            </div>

            <div className="rounded-2xl border border-[var(--green-tint-30)] bg-[var(--green-tint-soft)] p-7">
                <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                    Strategy Approval Required
                </h3>

                <p className="mt-3 text-lg leading-8 text-[var(--text-primary)]">
                    Are you satisfied with the strategy's performance, or would
                    you like to make changes before code generation?
                </p>

                <p className="mt-3 text-sm text-[var(--text-muted)]">
                    Code generation will only become available after you approve
                    the current strategy performance.
                </p>
            </div>
        </section>
    );
}

function BacktestPanel({
    strategyId,
    strategyDescription,
    executablePlan,
    setWorkflowStage,
    onResult,
}) {
    const { user } = useAuth();

    const [config, setConfig] = useState(() =>
        inferBacktestConfig(executablePlan)
    );
    const [phase, setPhase] = useState("running");
    const [currentStep, setCurrentStep] = useState(0);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [analysis, setAnalysis] = useState("");
    const [report, setReport] = useState(null);
    const [analysisLoading, setAnalysisLoading] = useState(false);

    const hasAutoRun = useRef(false);

    useEffect(() => {
        if (phase !== "running") return undefined;

        const timer = setInterval(() => {
            setCurrentStep((step) =>
                Math.min(step + 1, RUN_STEPS.length - 1)
            );
        }, 1500);

        return () => clearInterval(timer);
    }, [phase]);

    async function execute(nextConfig) {
        setPhase("running");
        setCurrentStep(0);
        setError("");
        setResult(null);
        setAnalysis("");
        setReport(null);
        setAnalysisLoading(false);

        try {
            const data = await runBacktest({
                description: strategyDescription || "",
                executablePlan: executablePlan || {},
                ...nextConfig,
            });

            setResult(data);
            setPhase("done");
            setCurrentStep(RUN_STEPS.length - 1);
            setWorkflowStage("report");
            onResult?.(data);

            void saveBacktestRun({
                userId: user?.id,
                strategyId,
                result: data,
            });

            setAnalysisLoading(true);
            try {
                const ai = await analyzePerformance(data);
                setAnalysis(ai?.analysis || "");
                setReport(ai?.report || null);
            } catch (analysisError) {
                console.error("AI performance analysis failed:", analysisError);
                setAnalysis("");
                setReport(null);
            } finally {
                setAnalysisLoading(false);
            }
        } catch (backtestError) {
            console.error("Backtest failed:", backtestError);
            setError(
                backtestError?.response?.data?.detail ||
                    backtestError?.message ||
                    "The backtest could not be completed."
            );
            setPhase("error");
        }
    }

    useEffect(() => {
        if (hasAutoRun.current) return;
        hasAutoRun.current = true;
        void execute(config);
        // The initial config is intentionally captured once on mount.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function updateConfig(key, value) {
        setConfig((previous) => ({ ...previous, [key]: value }));
    }

    return (
        <div className="space-y-8">
            <ConfigCard
                config={config}
                onChange={updateConfig}
                onRun={() => void execute(config)}
                running={phase === "running"}
            />

            {phase === "running" && (
                <ProgressPanel currentStep={currentStep} />
            )}

            {phase === "error" && (
                <ErrorPanel
                    error={error}
                    onRetry={() => void execute(config)}
                />
            )}

            {phase === "done" && result && (
                <PerformanceReport
                    result={result}
                    analysis={analysis}
                    report={report}
                    analysisLoading={analysisLoading}
                    onRerun={() => void execute(config)}
                />
            )}
        </div>
    );
}

export default BacktestPanel;
