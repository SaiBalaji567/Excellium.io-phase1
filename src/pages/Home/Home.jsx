import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    Bell,
    Clock3,
    FileText,
    LineChart,
    Newspaper,
    Plus,
} from "lucide-react";

import DashboardNavbar from "../../components/dashboard/DashboardNavbar";
import Footer from "../../components/layout/Footer/Footer";
import { useAuth } from "../../context/AuthContext";
import { getProfile, profileFromMetadata } from "../../services/profileService";
import { loadPaperAccounts, loadPaperTrades } from "../../services/paperService";
import { supabase } from "../../services/supabase";

function formatDate(value) {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function toNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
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

function formatMoney(value) {
    const number = toNumber(value);
    return number.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    });
}

function stageLabel(stage) {
    const map = {
        describe: "Draft",
        interpret: "Interpreting",
        clarify: "Clarifying",
        backtest: "Backtest",
        report: "Report",
        code: "Code",
        deployed: "Paper trading",
    };
    return map[stage] || "Draft";
}

function statusTone(stage) {
    if (stage === "code" || stage === "report") return "bg-[var(--green-tint)] text-[var(--green-ink)]";
    return "bg-[var(--bg-primary)] text-[var(--text-secondary)]";
}



function Panel({ title, icon: Icon, action, children }) {
    return (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--green-tint)] text-[var(--green-ink)]">
                        <Icon size={18} />
                    </div>
                    <h2 className="text-xl font-semibold text-[var(--text-primary)]">{title}</h2>
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

function EmptyState({ title, description }) {
    return (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg-primary)]/40 px-5 py-8 text-center">
            <p className="font-medium text-[var(--text-primary)]">{title}</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--text-secondary)]">{description}</p>
        </div>
    );
}

function Home() {
    const { user } = useAuth();
    const [strategies, setStrategies] = useState([]);
    const [loadingStrategies, setLoadingStrategies] = useState(true);
    const [profile, setProfile] = useState(() => profileFromMetadata(user));
    const [paperTrades, setPaperTrades] = useState([]);
    const [paperAccounts, setPaperAccounts] = useState([]);
    const [loadingTrades, setLoadingTrades] = useState(true);

    const { name, accountType, balance } = profile;

    useEffect(() => {
        let active = true;
        async function loadProfile() {
            if (!user?.id) return;
            const nextProfile = await getProfile(user.id);
            if (active && nextProfile) setProfile(nextProfile);
        }
        loadProfile();
        return () => {
            active = false;
        };
    }, [user?.id]);

    useEffect(() => {
        let active = true;
        async function load() {
            if (!user?.id) {
                if (active) {
                    setStrategies([]);
                    setLoadingStrategies(false);
                }
                return;
            }
            setLoadingStrategies(true);
            const { data, error } = await supabase
                .from("strategies")
                .select("id,name,workflow_stage,created_at,updated_at")
                .eq("user_id", user.id)
                .order("updated_at", { ascending: false })
                .limit(6);

            if (!active) return;
            if (error) {
                console.error("Failed to load strategies:", error);
                setStrategies([]);
            } else {
                setStrategies(data || []);
            }
            setLoadingStrategies(false);
        }
        load();
        return () => {
            active = false;
        };
    }, [user?.id]);

    useEffect(() => {
        let active = true;
        async function loadPaper() {
            if (!user?.id) {
                if (active) {
                    setPaperTrades([]);
                    setPaperAccounts([]);
                    setLoadingTrades(false);
                }
                return;
            }

            setLoadingTrades(true);
            const [tradeRes, accountRes] = await Promise.all([
                loadPaperTrades(user.id, 8),
                loadPaperAccounts(user.id),
            ]);

            if (!active) return;
            setPaperTrades(tradeRes.error ? [] : tradeRes.data || []);
            setPaperAccounts(accountRes.error ? [] : accountRes.data || []);
            setLoadingTrades(false);
        }
        loadPaper();

        const timer = setInterval(loadPaper, 20000);
        return () => {
            active = false;
            clearInterval(timer);
        };
    }, [user?.id]);

    const activityItems = useMemo(() => {
        return (strategies || []).slice(0, 5).map((s) => ({
            id: s.id,
            title: s.name || "Untitled strategy",
            detail: `Workflow stage: ${stageLabel(s.workflow_stage)}`,
            time: formatDate(s.updated_at || s.created_at),
        }));
    }, [strategies]);

    return (
        <main className="relative min-h-screen overflow-hidden bg-[var(--bg-primary)]">
            <div className="pointer-events-none absolute left-1/2 top-0 h-[min(600px,92vw)] w-[min(600px,92vw)] -translate-x-1/2 rounded-full bg-[var(--green-tint)] blur-[180px]" />
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                style={{
                    backgroundImage: `
                        linear-gradient(var(--grid-line) 1px, transparent 1px),
                        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)
                    `,
                    backgroundSize: "40px 40px",
                }}
            />

            <div className="relative z-10 flex min-h-screen flex-col">
                <DashboardNavbar ctaLabel="" ctaTo="" />

                <section className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
                    <div className="max-w-4xl">
                        <span className="inline-flex rounded-full border border-[var(--green-tint-20)] bg-[var(--green-tint)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--green-ink)]">
                            Excellium Dashboard
                        </span>
                        <h1 className="mt-6 text-[clamp(2rem,7vw,3.75rem)] font-bold leading-tight text-[var(--text-primary)]">
                            Welcome back, {name}.
                            <br />
                            Build, test, and automate.
                        </h1>

                        <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                            <Link
                                to="/dashboard"
                                className="inline-flex items-center gap-2 rounded-2xl bg-[var(--green)] px-6 py-3.5 font-semibold text-black transition-all duration-300 hover:scale-[1.02]"
                            >
                                Start Trading
                                <ArrowRight size={18} />
                            </Link>
                        </div>
                    </div>

                    <div className="mt-14 space-y-6">
                        <Panel
                            title="Recent Trades"
                            icon={LineChart}
                            action={
                                <Link
                                    to="/operations"
                                    className="inline-flex items-center gap-1 text-sm font-medium text-[var(--green-ink)] hover:underline"
                                >
                                    Open operations
                                    <ArrowRight size={14} />
                                </Link>
                            }
                        >
                            <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]">
                                <span>
                                    {paperAccounts.filter((a) => a.status === "active").length} paper strategy(ies) running
                                </span>
                                <span aria-hidden="true">•</span>
                                <span>
                                    {paperTrades.filter((t) => t.status === "open").length} open position(s)
                                </span>
                                <span aria-hidden="true">•</span>
                                <span>Simulated money, real market candles</span>
                            </div>

                            {loadingTrades ? (
                                <p className="text-sm text-[var(--text-secondary)]">Loading paper trades...</p>
                            ) : paperTrades.length === 0 ? (
                                <EmptyState
                                    title="No paper trades yet"
                                    description="Deploy a tested strategy in Operations. Every simulated entry and exit appears here automatically."
                                />
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-left text-sm">
                                        <thead className="text-[var(--text-muted)]">
                                            <tr className="border-b border-[var(--border)]">
                                                <th className="py-3 pr-4 font-medium">Instrument</th>
                                                <th className="py-3 pr-4 font-medium">Side</th>
                                                <th className="py-3 pr-4 font-medium">Entry</th>
                                                <th className="py-3 pr-4 font-medium">Exit</th>
                                                <th className="py-3 pr-4 font-medium">P&amp;L</th>
                                                <th className="py-3 font-medium">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paperTrades.map((trade) => {
                                                const pnl = toNumber(trade.pnl);
                                                const isOpen = trade.status === "open";
                                                return (
                                                    <tr
                                                        key={trade.id}
                                                        className="border-b border-[var(--border)]/60 last:border-b-0"
                                                    >
                                                        <td className="py-3 pr-4 text-[var(--text-primary)]">
                                                            {trade.symbol}
                                                            <span className="ml-2 text-xs text-[var(--text-muted)]">
                                                                {trade.timeframe}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 pr-4 text-[var(--text-secondary)]">
                                                            {trade.direction === "long" ? "Long" : "Short"}
                                                        </td>
                                                        <td className="py-3 pr-4 text-[var(--text-primary)]">
                                                            {formatPrice(trade.entry_price)}
                                                        </td>
                                                        <td className="py-3 pr-4 text-[var(--text-primary)]">
                                                            {isOpen ? "—" : formatPrice(trade.exit_price)}
                                                        </td>
                                                        <td
                                                            className={`py-3 pr-4 font-medium ${
                                                                isOpen
                                                                    ? "text-[var(--text-muted)]"
                                                                    : pnl > 0
                                                                      ? "text-[var(--green-ink)]"
                                                                      : pnl < 0
                                                                        ? "text-red-300"
                                                                        : "text-[var(--text-secondary)]"
                                                            }`}
                                                        >
                                                            {isOpen
                                                                ? "Open"
                                                                : `${pnl > 0 ? "+" : ""}${formatMoney(pnl)}`}
                                                        </td>
                                                        <td className="py-3">
                                                            <span
                                                                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                                                                    isOpen
                                                                        ? "border-[var(--green-tint-25)] bg-[var(--green-tint)] text-[var(--green-ink)]"
                                                                        : "border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                                                                }`}
                                                            >
                                                                {isOpen ? "Open" : trade.exit_reason || "Closed"}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </Panel>

                        <Panel
                            title="Your Strategies"
                            icon={FileText}
                            action={
                                <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-[var(--green-ink)] hover:underline">
                                    <Plus size={14} />
                                    New strategy
                                </Link>
                            }
                        >
                            {loadingStrategies ? (
                                <p className="text-sm text-[var(--text-secondary)]">Loading strategies...</p>
                            ) : strategies.length === 0 ? (
                                <EmptyState
                                    title="No saved strategies"
                                    description="Create your first strategy in AI Core."
                                />
                            ) : (
                                <div className="space-y-3">
                                    {strategies.map((s) => (
                                        <div key={s.id} className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/45 p-4 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="min-w-0">
                                                <p className="truncate font-medium text-[var(--text-primary)]">{s.name || "Untitled strategy"}</p>
                                                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                                                    Platform: AI Strategy Builder • Updated {formatDate(s.updated_at || s.created_at)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusTone(s.workflow_stage)}`}>
                                                    {stageLabel(s.workflow_stage)}
                                                </span>
                                                <Link
                                                    to="/dashboard"
                                                    className="inline-flex items-center gap-1 text-sm font-medium text-[var(--green-ink)] hover:underline"
                                                >
                                                    Open
                                                    <ArrowRight size={14} />
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Panel>

                        <Panel
                            title="Market Updates"
                            icon={Newspaper}
                        >
                            <EmptyState
                                title="Market updates not connected"
                                description="Live market news will appear here when a news feed is connected."
                            />
                        </Panel>

                        <Panel
                            title="Activity & Updates"
                            icon={Bell}
                        >
                            <div className="space-y-3">
                                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/45 p-4">
                                    <div className="flex items-start gap-3">
                                        <Clock3 size={16} className="mt-0.5 shrink-0 text-[var(--green-ink)]" />
                                        <div>
                                            <p className="text-sm font-medium text-[var(--text-primary)]">Account mode: {accountType === "live" ? "Live" : "Demo"}</p>
                                            <p className="mt-1 text-sm text-[var(--text-secondary)]">
                                                Balance: ${balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}. Manage this in your profile.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {loadingStrategies ? (
                                    <p className="text-sm text-[var(--text-secondary)]">Loading activity...</p>
                                ) : activityItems.length === 0 ? (
                                    <EmptyState
                                        title="No recent activity"
                                        description="Your strategy and account updates will appear here as you use Excellium."
                                    />
                                ) : (
                                    activityItems.map((item) => (
                                        <div key={item.id} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/45 p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">Strategy updated: {item.title}</p>
                                                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{item.detail}</p>
                                                </div>
                                                <span className="shrink-0 text-xs text-[var(--text-muted)]">{item.time}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </Panel>
                    </div>
                </section>

                <Footer />
            </div>
        </main>
    );
}

export default Home;
