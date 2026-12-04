import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    Bell,
    BrainCircuit,
    Clock3,
    FileText,
    LineChart,
    Newspaper,
    Plus,
    Wallet,
} from "lucide-react";

import DashboardNavbar from "../../components/dashboard/DashboardNavbar";
import Footer from "../../components/layout/Footer/Footer";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabase";

function formatDate(value) {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function stageLabel(stage) {
    const map = {
        describe: "Draft",
        interpret: "Interpreting",
        clarify: "Clarifying",
        backtest: "Backtest",
        report: "Report",
        code: "Code",
    };
    return map[stage] || "Draft";
}

function statusTone(stage) {
    if (stage === "code" || stage === "report") return "bg-[var(--green)]/10 text-[var(--green)]";
    return "bg-[var(--bg-primary)] text-[var(--text-secondary)]";
}

function QuickActionCard({ icon: Icon, title, description, to, meta, cta }) {
    return (
        <Link
            to={to}
            className="group rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--green)]/35"
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--green)]/25 bg-[var(--green)]/10 text-[var(--green)]">
                    <Icon size={24} />
                </div>
                <span className="rounded-full border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-muted)]">
                    {meta}
                </span>
            </div>
            <h3 className="mt-6 text-2xl font-semibold text-[var(--text-primary)]">{title}</h3>
            <p className="mt-3 leading-7 text-[var(--text-secondary)]">{description}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--green)] transition-all group-hover:gap-3">
                {cta}
                <ArrowRight size={16} />
            </span>
        </Link>
    );
}

function Panel({ title, icon: Icon, action, children }) {
    return (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--green)]/10 text-[var(--green)]">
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

    const name = user?.user_metadata?.name || user?.email?.split("@")[0] || "Trader";
    const accountType = user?.user_metadata?.accountType || "demo";
    const balance = Number(user?.user_metadata?.balance ?? (accountType === "live" ? 0 : 10000));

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
            <div className="pointer-events-none absolute left-1/2 top-0 h-[min(600px,92vw)] w-[min(600px,92vw)] -translate-x-1/2 rounded-full bg-[var(--green)]/10 blur-[180px]" />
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

            <div className="relative z-10">
                <DashboardNavbar ctaLabel="" ctaTo="" />

                <section className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
                    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
                        <div className="max-w-3xl">
                            <span className="inline-flex rounded-full border border-[var(--green)]/20 bg-[var(--green)]/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--green)]">
                                Excellium Dashboard
                            </span>
                            <h1 className="mt-6 text-[clamp(2rem,7vw,3.75rem)] font-bold leading-tight text-[var(--text-primary)]">
                                Welcome back, {name}.
                                <br />
                                Build, test, and automate.
                            </h1>
                            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">
                                Your trading workspace for AI strategy creation, performance review, and execution readiness.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
                                <Link
                                    to="/dashboard"
                                    className="inline-flex items-center gap-2 rounded-2xl bg-[var(--green)] px-6 py-3.5 font-semibold text-black transition-all duration-300 hover:scale-[1.02]"
                                >
                                    Start Trading
                                    <ArrowRight size={18} />
                                </Link>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <QuickActionCard
                                icon={BrainCircuit}
                                title="AI Core"
                                description="Generate, interpret, and refine trading strategies with Excellium's AI workflow."
                                to="/dashboard"
                                meta="Live"
                                cta="Open AI Core"
                            />
                            <QuickActionCard
                                icon={Wallet}
                                title="Wallet"
                                description={`${accountType === "live" ? "Live" : "Demo"} account balance: $${balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}. Manage account mode and balance.`}
                                to="/profile"
                                meta={accountType === "live" ? "Live" : "Demo"}
                                cta="Open Wallet"
                            />
                        </div>
                    </div>

                    <div className="mt-14 grid gap-6 xl:grid-cols-2">
                        <Panel
                            title="Recent Trades"
                            icon={LineChart}
                            action={<span className="text-xs text-[var(--text-muted)]">Live trading feed</span>}
                        >
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="text-[var(--text-muted)]">
                                        <tr className="border-b border-[var(--border)]">
                                            <th className="py-3 pr-4 font-medium">Instrument</th>
                                            <th className="py-3 pr-4 font-medium">Entry</th>
                                            <th className="py-3 pr-4 font-medium">Exit</th>
                                            <th className="py-3 pr-4 font-medium">P&amp;L</th>
                                            <th className="py-3 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                </table>
                            </div>
                            <div className="mt-4">
                                <EmptyState
                                    title="No trades yet"
                                    description="Recent trades will appear here when broker/automation execution is connected. No trade data is shown until it exists."
                                />
                            </div>
                        </Panel>

                        <Panel
                            title="Your Strategies"
                            icon={FileText}
                            action={
                                <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-[var(--green)] hover:underline">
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
                                    description="Start with AI Core to create your first strategy. Your saved strategies will show up here."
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
                                                    className="inline-flex items-center gap-1 text-sm font-medium text-[var(--green)] hover:underline"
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
                            action={<span className="text-xs text-[var(--text-muted)]">External feed</span>}
                        >
                            <EmptyState
                                title="Market updates not connected"
                                description="Live market news and announcements will appear here once a market data/news feed is connected. No market news is fabricated."
                            />
                            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/35 p-4">
                                <p className="text-sm font-medium text-[var(--text-primary)]">What you’ll see here</p>
                                <ul className="mt-2 space-y-2 text-sm leading-6 text-[var(--text-secondary)]">
                                    <li>• Relevant market news for tracked instruments</li>
                                    <li>• Important announcements and volatility alerts</li>
                                    <li>• Market movement summaries</li>
                                </ul>
                            </div>
                        </Panel>

                        <Panel
                            title="Activity & Updates"
                            icon={Bell}
                            action={<span className="text-xs text-[var(--text-muted)]">Account activity</span>}
                        >
                            <div className="space-y-3">
                                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/45 p-4">
                                    <div className="flex items-start gap-3">
                                        <Clock3 size={16} className="mt-0.5 shrink-0 text-[var(--green)]" />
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
