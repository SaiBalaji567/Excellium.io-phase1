import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    Bot,
    Loader2,
    PauseCircle,
    PlayCircle,
    RefreshCw,
    Shield,
    StopCircle,
    TrendingDown,
    TrendingUp,
} from "lucide-react";

import DashboardNavbar from "../../components/dashboard/DashboardNavbar";
import Footer from "../../components/layout/Footer/Footer";
import { useAuth } from "../../context/AuthContext";
import {
    getProfile,
    profileFromMetadata,
} from "../../services/profileService";
import {
    closePaperPosition,
    deployPaperStrategy,
    getPaperEngineHealth,
    isMissingPaperTables,
    loadLatestBacktests,
    loadPaperAccounts,
    loadPaperTrades,
    pausePaperAccount,
    resumePaperAccount,
    runPaperOnce,
    stopPaperAccount,
} from "../../services/paperService";
import { supabase } from "../../services/supabase";

function toNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
}

function formatMoney(value) {
    const number = toNumber(value);
    return number.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    });
}

function formatPrice(value) {
    const number = toNumber(value);
    if (!number) return "—";
    const digits = number >= 1000 ? 2 : number >= 1 ? 4 : 6;
    return number.toLocaleString(undefined, {
        maximumFractionDigits: digits,
        minimumFractionDigits: Math.min(digits, 2),
    });
}

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatRelative(value) {
    if (!value) return "never";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "never";
    const seconds = Math.round((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

function StatusPill({ status }) {
    const tones = {
        active: "border-[var(--green-tint-25)] bg-[var(--green-tint)] text-[var(--green-ink)]",
        paused: "border-yellow-500/25 bg-yellow-500/10 text-yellow-400",
        stopped: "border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-secondary)]",
        open: "border-[var(--green-tint-25)] bg-[var(--green-tint)] text-[var(--green-ink)]",
        closed: "border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-secondary)]",
    };
    const labels = {
        active: "Running",
        paused: "Paused",
        stopped: "Stopped",
        open: "Open",
        closed: "Closed",
    };
    return (
        <span
            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                tones[status] || tones.stopped
            }`}
        >
            {labels[status] || status || "Not deployed"}
        </span>
    );
}

function SummaryCard({ label, value, sub, tone }) {
    return (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-5">
            <p className="text-sm text-[var(--text-muted)]">{label}</p>
            <p
                className={`mt-2 text-2xl font-semibold ${
                    tone === "green"
                        ? "text-[var(--green-ink)]"
                        : tone === "red"
                          ? "text-red-400"
                          : "text-[var(--text-primary)]"
                }`}
            >
                {value}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{sub}</p>
        </div>
    );
}

function EmptyState({ title, description }) {
    return (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg-primary)]/40 p-6 text-center">
            <p className="font-medium text-[var(--text-primary)]">{title}</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                {description}
            </p>
        </div>
    );
}

function Operations() {
    const { user } = useAuth();
    const userId = user?.id;

    const [strategies, setStrategies] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [trades, setTrades] = useState([]);
    const [latestRuns, setLatestRuns] = useState({});
    const [engine, setEngine] = useState(null);
    const [profile, setProfile] = useState(() => profileFromMetadata(user));
    const [loading, setLoading] = useState(true);
    const [missingTables, setMissingTables] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [busyId, setBusyId] = useState(null);
    const [engineBusy, setEngineBusy] = useState(false);

    const initialCapital = profile.balance > 0 ? profile.balance : 10000;

    const loadAll = useCallback(
        async ({ silent = false } = {}) => {
            if (!userId) {
                setStrategies([]);
                setAccounts([]);
                setTrades([]);
                setLatestRuns({});
                setLoading(false);
                return;
            }

            if (!silent) setLoading(true);

            const [strategyRes, accountRes, tradeRes, runRes] =
                await Promise.all([
                    supabase
                        .from("strategies")
                        .select("id,name,workflow_stage,updated_at")
                        .eq("user_id", userId)
                        .order("updated_at", { ascending: false })
                        .limit(30),
                    loadPaperAccounts(userId),
                    loadPaperTrades(userId, 100),
                    loadLatestBacktests(userId),
                ]);

            if (strategyRes.error) {
                console.error("Failed to load strategies:", strategyRes.error);
                setError(strategyRes.error.message);
            }

            const paperError = accountRes.error || tradeRes.error;
            if (paperError) {
                if (isMissingPaperTables(paperError)) {
                    setMissingTables(true);
                } else {
                    console.error("Failed to load paper trading:", paperError);
                    setError(paperError.message);
                }
            } else {
                setMissingTables(false);
            }

            setStrategies(strategyRes.data || []);
            setAccounts(accountRes.data || []);
            setTrades(tradeRes.data || []);

            const byStrategy = {};
            for (const run of runRes.data || []) {
                if (run?.strategy_id && !byStrategy[run.strategy_id]) {
                    byStrategy[run.strategy_id] = run;
                }
            }
            setLatestRuns(byStrategy);
            setLoading(false);
        },
        [userId]
    );

    useEffect(() => {
        const kickoff = setTimeout(() => loadAll(), 0);
        const timer = setInterval(() => loadAll({ silent: true }), 15000);
        return () => {
            clearTimeout(kickoff);
            clearInterval(timer);
        };
    }, [loadAll]);

    useEffect(() => {
        let active = true;
        async function ping() {
            const health = await getPaperEngineHealth();
            if (active) setEngine(health);
        }
        ping();
        const timer = setInterval(ping, 20000);
        return () => {
            active = false;
            clearInterval(timer);
        };
    }, []);

    useEffect(() => {
        let active = true;
        if (!user?.id) return undefined;
        getProfile(user.id).then((next) => {
            if (active && next) setProfile(next);
        });
        return () => {
            active = false;
        };
    }, [user?.id]);

    const accountByStrategy = useMemo(
        () =>
            Object.fromEntries(
                accounts.map((account) => [account.strategy_id, account])
            ),
        [accounts]
    );

    const strategyName = useCallback(
        (strategyId) =>
            strategies.find((strategy) => strategy.id === strategyId)?.name ||
            "Strategy",
        [strategies]
    );

    const openTrades = trades.filter((trade) => trade.status === "open");
    const closedTrades = trades.filter((trade) => trade.status === "closed");
    const activeAccounts = accounts.filter(
        (account) => account.status === "active"
    );
    const realized = closedTrades.reduce(
        (sum, trade) => sum + toNumber(trade.pnl),
        0
    );
    const wins = closedTrades.filter((trade) => toNumber(trade.pnl) > 0).length;
    const winRate = closedTrades.length
        ? (wins / closedTrades.length) * 100
        : 0;

    async function refresh({ silent = true } = {}) {
        await loadAll({ silent });
        const health = await getPaperEngineHealth();
        setEngine(health);
    }

    async function handleDeploy(strategy) {
        const run = latestRuns[strategy.id];
        if (!run?.spec) {
            setNotice(
                "Run /test in AI Core first. Paper trading needs the exact rules from a completed backtest."
            );
            return;
        }

        setBusyId(strategy.id);
        setError("");
        setNotice("");
        try {
            const existing = accountByStrategy[strategy.id];
            const result = await deployPaperStrategy({
                strategyId: strategy.id,
                spec: run.spec,
                symbol: run.symbol || run.spec?.symbol,
                timeframe: run.timeframe || run.spec?.timeframe,
                initialCapital,
                description: strategy.name,
                restart: existing?.status === "stopped",
            });

            if (result?.evaluation?.ok === false) {
                setNotice(
                    `Deployed, but the first market check failed: ${result.evaluation.error}`
                );
            } else {
                setNotice(
                    `${strategy.name} is now paper trading ${
                        run.symbol || run.spec?.symbol
                    } ${run.timeframe || run.spec?.timeframe}. Trades appear below as rules trigger.`
                );
            }
            await refresh();
        } catch (deployError) {
            setError(deployError.message);
        } finally {
            setBusyId(null);
        }
    }

    async function handleAccountAction(account, action) {
        setBusyId(account.strategy_id);
        setError("");
        setNotice("");
        try {
            let result = null;
            if (action === "pause") {
                result = await pausePaperAccount(account.id);
                setNotice("Paper strategy paused. Open positions stay open.");
            } else if (action === "resume") {
                result = await resumePaperAccount(account.id);
                setNotice("Paper strategy resumed. The engine will keep checking rules.");
            } else if (action === "stop") {
                result = await stopPaperAccount(account.id);
                setNotice(
                    result?.closedTrade
                        ? `Strategy stopped and the open position was closed at market (${formatMoney(
                              result.closedTrade.pnl
                          )}).`
                        : "Strategy stopped."
                );
            } else if (action === "close") {
                result = await closePaperPosition(account.id);
                setNotice(
                    result?.closedTrade
                        ? `Position closed at market (${formatMoney(
                              result.closedTrade.pnl
                          )}). The strategy keeps running.`
                        : "There was no open position to close."
                );
            }
            await refresh();
        } catch (actionError) {
            setError(actionError.message);
        } finally {
            setBusyId(null);
        }
    }

    async function handleRunOnce() {
        setEngineBusy(true);
        setError("");
        setNotice("");
        try {
            const result = await runPaperOnce();
            setNotice(
                `Engine checked ${result?.evaluated ?? 0} active account(s). ${
                    result?.engine?.lastError
                        ? `Last note: ${result.engine.lastError}`
                        : "No errors reported."
                }`
            );
            await refresh();
        } catch (runError) {
            setError(runError.message);
        } finally {
            setEngineBusy(false);
        }
    }

    const engineReady = engine?.configured !== false;
    const engineRunning = Boolean(engine?.running);

    return (
        <main className="flex min-h-screen flex-col bg-[var(--bg-primary)]">
            <DashboardNavbar ctaLabel="" ctaTo="" />

            <section className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-3xl">
                        <span className="inline-flex rounded-full border border-[var(--green-tint-20)] bg-[var(--green-tint)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--green-ink)]">
                            Paper Trading
                        </span>
                        <h1 className="mt-6 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                            Execution & Monitoring
                        </h1>
                        <p className="mt-4 leading-7 text-[var(--text-secondary)]">
                            Deployed strategies are checked around the clock
                            against live market candles. Money is simulated —
                            no broker orders are sent.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={handleRunOnce}
                            disabled={engineBusy}
                            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)]/60 px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--green)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {engineBusy ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <Bot size={16} />
                            )}
                            Check now
                        </button>
                        <button
                            type="button"
                            onClick={() => refresh({ silent: false })}
                            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)]/60 px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--green)]"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>
                    </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/45 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <span
                            className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                                engineRunning
                                    ? "animate-pulse bg-[var(--green)]"
                                    : "bg-[var(--text-muted)]"
                            }`}
                        />
                        <div>
                            <p className="text-sm font-semibold text-[var(--text-primary)]">
                                {engine === null
                                    ? "Engine status unavailable"
                                    : !engineReady
                                      ? "Paper engine not configured"
                                      : engineRunning
                                        ? "Paper engine running"
                                        : "Paper engine idle"}
                            </p>
                            <p className="mt-1 text-sm text-[var(--text-secondary)]">
                                {engine === null
                                    ? "The AI backend did not respond to the status check."
                                    : !engineReady
                                      ? "Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the AI service, then redeploy it."
                                      : `Checks every ${
                                            engine.intervalSeconds || 30
                                        }s • last check ${formatRelative(
                                            engine.lastTickAt
                                        )} • ${engine.lastAccounts || 0} account(s) checked`}
                            </p>
                        </div>
                    </div>
                    {engine?.lastError ? (
                        <p className="max-w-xl text-xs leading-5 text-yellow-400/90">
                            {engine.lastError}
                        </p>
                    ) : null}
                </div>

                {missingTables ? (
                    <div className="mt-6 flex items-start gap-3 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5">
                        <AlertTriangle
                            size={18}
                            className="mt-0.5 shrink-0 text-yellow-400"
                        />
                        <div>
                            <p className="font-semibold text-[var(--text-primary)]">
                                Paper trading tables are not initialized
                            </p>
                            <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
                                Run{" "}
                                <code className="rounded bg-[var(--bg-primary)] px-1.5 py-0.5 font-mono text-xs">
                                    supabase/migrations/004_paper_trading.sql
                                </code>{" "}
                                in the Supabase SQL editor, then refresh this
                                page.
                            </p>
                        </div>
                    </div>
                ) : null}

                {error ? (
                    <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4">
                        <AlertTriangle
                            size={18}
                            className="mt-0.5 shrink-0 text-red-400"
                        />
                        <p className="text-sm leading-6 text-red-300">{error}</p>
                    </div>
                ) : null}

                {notice ? (
                    <div className="mt-6 rounded-2xl border border-[var(--green-tint-20)] bg-[var(--green-tint-soft)] p-4 text-sm leading-6 text-[var(--text-secondary)]">
                        {notice}
                    </div>
                ) : null}

                <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <SummaryCard
                        label="Running strategies"
                        value={activeAccounts.length}
                        sub={`${accounts.length} deployed in total`}
                    />
                    <SummaryCard
                        label="Open positions"
                        value={openTrades.length}
                        sub="Simulated positions from live candles"
                    />
                    <SummaryCard
                        label="Realized P&L"
                        value={formatMoney(realized)}
                        sub={`${closedTrades.length} closed paper trade(s)`}
                        tone={realized > 0 ? "green" : realized < 0 ? "red" : undefined}
                    />
                    <SummaryCard
                        label="Win rate"
                        value={
                            closedTrades.length ? `${winRate.toFixed(1)}%` : "—"
                        }
                        sub={
                            closedTrades.length
                                ? `${wins} of ${closedTrades.length} closed trades`
                                : "No closed trades yet"
                        }
                    />
                </div>

                <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
                    <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <Activity
                                    size={18}
                                    className="text-[var(--green-ink)]"
                                />
                                <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                                    Strategy Deployment
                                </h2>
                            </div>
                            <span className="text-xs text-[var(--text-muted)]">
                                Paper capital per strategy: {formatMoney(initialCapital)}
                            </span>
                        </div>

                        <div className="mt-5 space-y-3">
                            {loading ? (
                                <p className="text-sm text-[var(--text-secondary)]">
                                    Loading strategies...
                                </p>
                            ) : (() => {
                                const deployable = strategies.filter((s) => {
                                    const account = accountByStrategy[s.id];
                                    const run = latestRuns[s.id];
                                    const stage = (s.workflow_stage || "").toLowerCase();
                                    return Boolean(
                                        account ||
                                        run ||
                                        ["report", "code", "deployed"].includes(stage)
                                    );
                                });

                                if (deployable.length === 0) {
                                    return (
                                        <EmptyState
                                            title="No deployed or ready strategies"
                                            description="Finish a backtest in AI Core. Tested and deployed strategies appear here."
                                        />
                                    );
                                }

                                return deployable.map((strategy) => {
                                    const run = latestRuns[strategy.id];
                                    const account =
                                        accountByStrategy[strategy.id];
                                    const isBusy = busyId === strategy.id;
                                    const hasOpen = openTrades.some(
                                        (trade) =>
                                            trade.account_id === account?.id
                                    );
                                    const market = run
                                        ? `${
                                              run.symbol ||
                                              run.spec?.symbol ||
                                              "—"
                                          } ${
                                              run.timeframe ||
                                              run.spec?.timeframe ||
                                              "—"
                                          }`
                                        : "No completed backtest";

                                    return (
                                        <div
                                            key={strategy.id}
                                            className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/40 p-4"
                                        >
                                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-[var(--text-primary)]">
                                                        {strategy.name ||
                                                            "Untitled strategy"}
                                                    </p>
                                                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                                                        {market}
                                                        {account
                                                            ? ` • Equity ${formatMoney(
                                                                  account.equity
                                                              )} • Checked ${formatRelative(
                                                                  account.last_evaluated_at
                                                              )}`
                                                            : ""}
                                                    </p>
                                                    {run ? (
                                                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                                                            Rules from backtest{" "}
                                                            {formatDate(
                                                                run.created_at
                                                            )}
                                                            {run.spec?.entry?.type
                                                                ? ` • ${run.spec.entry.type.replaceAll(
                                                                      "_",
                                                                      " "
                                                                  )}`
                                                                : ""}
                                                        </p>
                                                    ) : (
                                                        <p className="mt-1 text-xs text-yellow-400/80">
                                                            Run /test in AI Core
                                                            to make this strategy
                                                            deployable.
                                                        </p>
                                                    )}
                                                    {account?.last_error ? (
                                                        <p className="mt-2 text-xs leading-5 text-yellow-400/90">
                                                            Last engine note:{" "}
                                                            {account.last_error}
                                                        </p>
                                                    ) : null}
                                                    {account?.last_note ? (
                                                        <p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">
                                                            {account.last_note}
                                                        </p>
                                                    ) : null}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                                    <StatusPill
                                                        status={
                                                            account?.status ||
                                                            "stopped"
                                                        }
                                                    />

                                                    {!account ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeploy(
                                                                    strategy
                                                                )
                                                            }
                                                            disabled={
                                                                isBusy || !run
                                                            }
                                                            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--green)] px-3 py-2 text-xs font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            {isBusy ? (
                                                                <Loader2
                                                                    size={14}
                                                                    className="animate-spin"
                                                                />
                                                            ) : (
                                                                <PlayCircle
                                                                    size={14}
                                                                />
                                                            )}
                                                            Deploy paper
                                                        </button>
                                                    ) : null}

                                                    {account?.status ===
                                                    "active" ? (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleAccountAction(
                                                                        account,
                                                                        "pause"
                                                                    )
                                                                }
                                                                disabled={
                                                                    isBusy
                                                                }
                                                                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-yellow-500/40 disabled:opacity-50"
                                                            >
                                                                <PauseCircle
                                                                    size={14}
                                                                />
                                                                Pause
                                                            </button>
                                                            {hasOpen ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleAccountAction(
                                                                            account,
                                                                            "close"
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        isBusy
                                                                    }
                                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--green-tint-50)] disabled:opacity-50"
                                                                >
                                                                    <Activity
                                                                        size={14}
                                                                    />
                                                                    Close trade
                                                                </button>
                                                            ) : null}
                                                        </>
                                                    ) : null}

                                                    {account?.status ===
                                                    "paused" ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleAccountAction(
                                                                    account,
                                                                    "resume"
                                                                )
                                                            }
                                                            disabled={isBusy}
                                                            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--green)] px-3 py-2 text-xs font-semibold text-black transition hover:opacity-90 disabled:opacity-50"
                                                        >
                                                            <PlayCircle
                                                                size={14}
                                                            />
                                                            Resume
                                                        </button>
                                                    ) : null}

                                                    {account &&
                                                    account.status !==
                                                        "stopped" ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleAccountAction(
                                                                    account,
                                                                    "stop"
                                                                )
                                                            }
                                                            disabled={isBusy}
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/25 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                                                        >
                                                            {isBusy ? (
                                                                <Loader2
                                                                    size={14}
                                                                    className="animate-spin"
                                                                />
                                                            ) : (
                                                                <StopCircle
                                                                    size={14}
                                                                />
                                                            )}
                                                            Stop
                                                        </button>
                                                    ) : null}

                                                    {account?.status ===
                                                    "stopped" ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeploy(
                                                                    strategy
                                                                )
                                                            }
                                                            disabled={
                                                                isBusy || !run
                                                            }
                                                            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--green)] px-3 py-2 text-xs font-semibold text-black transition hover:opacity-90 disabled:opacity-50"
                                                        >
                                                            <PlayCircle
                                                                size={14}
                                                            />
                                                            Redeploy
                                                        </button>
                                                    ) : null}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6">
                            <div className="flex items-center gap-3">
                                <Shield
                                    size={18}
                                    className="text-[var(--green-ink)]"
                                />
                                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                                    How paper trading works
                                </h2>
                            </div>
                            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--text-secondary)]">
                                <li>
                                    • Rules come from the strategy&apos;s
                                    latest completed backtest.
                                </li>
                                <li>
                                    • The engine re-checks live candles every
                                    30 seconds, day and night.
                                </li>
                                <li>
                                    • Entries, stops, targets, and P&amp;L are
                                    simulated; no broker is connected.
                                </li>
                                <li>
                                    • Every simulated order is stored in the
                                    trade log below.
                                </li>
                            </ul>
                            <Link
                                to="/dashboard"
                                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[var(--green-ink)] hover:underline"
                            >
                                Open AI Core
                                <ArrowRight size={14} />
                            </Link>
                        </div>

                        <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                                    Paper equity
                                </h2>
                                <span className="text-xs text-[var(--text-muted)]">
                                    Across {accounts.length} deployment(s)
                                </span>
                            </div>
                            <p className="mt-3 text-3xl font-semibold text-[var(--text-primary)]">
                                {formatMoney(
                                    accounts.reduce(
                                        (sum, account) =>
                                            sum + toNumber(account.equity),
                                        0
                                    )
                                )}
                            </p>
                            <p className="mt-2 text-sm text-[var(--text-secondary)]">
                                Starting capital per strategy is{" "}
                                {formatMoney(initialCapital)}. Demo balance is
                                managed on your profile.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <Activity size={18} className="text-[var(--green-ink)]" />
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                                Open Positions
                            </h2>
                        </div>
                        <span className="text-xs text-[var(--text-muted)]">
                            {openTrades.length} open
                        </span>
                    </div>

                    <div className="mt-5">
                        {openTrades.length === 0 ? (
                            <EmptyState
                                title="No open positions"
                                description="When a deployed strategy's rules trigger, the simulated position appears here."
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="text-[var(--text-muted)]">
                                        <tr className="border-b border-[var(--border)]">
                                            <th className="py-3 pr-4 font-medium">Strategy</th>
                                            <th className="py-3 pr-4 font-medium">Market</th>
                                            <th className="py-3 pr-4 font-medium">Side</th>
                                            <th className="py-3 pr-4 font-medium">Entry</th>
                                            <th className="py-3 pr-4 font-medium">Stop</th>
                                            <th className="py-3 pr-4 font-medium">Target</th>
                                            <th className="py-3 pr-4 font-medium">Risk</th>
                                            <th className="py-3 font-medium">Opened</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {openTrades.map((trade) => (
                                            <tr
                                                key={trade.id}
                                                className="border-b border-[var(--border)]/60 last:border-b-0"
                                            >
                                                <td className="max-w-[220px] truncate py-3 pr-4 text-[var(--text-primary)]">
                                                    {strategyName(trade.strategy_id)}
                                                </td>
                                                <td className="py-3 pr-4 text-[var(--text-secondary)]">
                                                    {trade.symbol} {trade.timeframe}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1 font-medium ${
                                                            trade.direction ===
                                                            "long"
                                                                ? "text-[var(--green-ink)]"
                                                                : "text-red-300"
                                                        }`}
                                                    >
                                                        {trade.direction ===
                                                        "long" ? (
                                                            <TrendingUp size={14} />
                                                        ) : (
                                                            <TrendingDown size={14} />
                                                        )}
                                                        {trade.direction ===
                                                        "long"
                                                            ? "Long"
                                                            : "Short"}
                                                    </span>
                                                </td>
                                                <td className="py-3 pr-4 text-[var(--text-primary)]">
                                                    {formatPrice(trade.entry_price)}
                                                </td>
                                                <td className="py-3 pr-4 text-[var(--text-secondary)]">
                                                    {formatPrice(trade.stop_price)}
                                                </td>
                                                <td className="py-3 pr-4 text-[var(--text-secondary)]">
                                                    {formatPrice(trade.take_profit)}
                                                </td>
                                                <td className="py-3 pr-4 text-[var(--text-secondary)]">
                                                    {formatMoney(trade.risk_amount)}
                                                </td>
                                                <td className="py-3 text-[var(--text-secondary)]">
                                                    {formatDate(trade.opened_at)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <Activity size={18} className="text-[var(--green-ink)]" />
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                                Recent Trades
                            </h2>
                        </div>
                        <span className="text-xs text-[var(--text-muted)]">
                            Latest {Math.min(trades.length, 25)} paper trades
                        </span>
                    </div>

                    <div className="mt-5">
                        {trades.length === 0 ? (
                            <EmptyState
                                title="No paper trades yet"
                                description="Deploy a strategy above. The engine logs every simulated entry and exit here automatically."
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="text-[var(--text-muted)]">
                                        <tr className="border-b border-[var(--border)]">
                                            <th className="py-3 pr-4 font-medium">Opened</th>
                                            <th className="py-3 pr-4 font-medium">Strategy</th>
                                            <th className="py-3 pr-4 font-medium">Market</th>
                                            <th className="py-3 pr-4 font-medium">Side</th>
                                            <th className="py-3 pr-4 font-medium">Entry</th>
                                            <th className="py-3 pr-4 font-medium">Exit</th>
                                            <th className="py-3 pr-4 font-medium">P&amp;L</th>
                                            <th className="py-3 font-medium">Result</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {trades.slice(0, 25).map((trade) => {
                                            const pnl = toNumber(trade.pnl);
                                            return (
                                                <tr
                                                    key={trade.id}
                                                    className="border-b border-[var(--border)]/60 last:border-b-0"
                                                >
                                                    <td className="py-3 pr-4 text-[var(--text-secondary)]">
                                                        {formatDate(trade.opened_at)}
                                                    </td>
                                                    <td className="max-w-[200px] truncate py-3 pr-4 text-[var(--text-primary)]">
                                                        {strategyName(trade.strategy_id)}
                                                    </td>
                                                    <td className="py-3 pr-4 text-[var(--text-secondary)]">
                                                        {trade.symbol} {trade.timeframe}
                                                    </td>
                                                    <td className="py-3 pr-4 text-[var(--text-secondary)]">
                                                        {trade.direction === "long"
                                                            ? "Long"
                                                            : "Short"}
                                                    </td>
                                                    <td className="py-3 pr-4 text-[var(--text-primary)]">
                                                        {formatPrice(trade.entry_price)}
                                                    </td>
                                                    <td className="py-3 pr-4 text-[var(--text-primary)]">
                                                        {trade.status === "open"
                                                            ? "—"
                                                            : formatPrice(trade.exit_price)}
                                                    </td>
                                                    <td
                                                        className={`py-3 pr-4 font-medium ${
                                                            trade.status === "open"
                                                                ? "text-[var(--text-muted)]"
                                                                : pnl > 0
                                                                  ? "text-[var(--green-ink)]"
                                                                  : pnl < 0
                                                                    ? "text-red-300"
                                                                    : "text-[var(--text-secondary)]"
                                                        }`}
                                                    >
                                                        {trade.status === "open"
                                                            ? "Open"
                                                            : `${pnl > 0 ? "+" : ""}${formatMoney(pnl)}`}
                                                    </td>
                                                    <td className="py-3">
                                                        <StatusPill
                                                            status={
                                                                trade.status === "open"
                                                                    ? "open"
                                                                    : "closed"
                                                            }
                                                        />
                                                        <span className="ml-2 text-xs text-[var(--text-muted)]">
                                                            {trade.exit_reason
                                                                ? trade.exit_reason
                                                                : ""}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}

export default Operations;
