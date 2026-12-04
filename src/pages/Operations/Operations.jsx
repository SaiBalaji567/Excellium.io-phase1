import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, AlertTriangle, PauseCircle, PlayCircle, Shield } from "lucide-react";

import DashboardNavbar from "../../components/dashboard/DashboardNavbar";
import Footer from "../../components/layout/Footer/Footer";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabase";

function StatusPill({ children, tone = "muted" }) {
    const tones = {
        muted: "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border)]",
        green: "bg-[var(--green)]/10 text-[var(--green)] border-[var(--green)]/20",
        yellow: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    };
    return <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone] || tones.muted}`}>{children}</span>;
}

function Operations() {
    const { user } = useAuth();
    const [strategies, setStrategies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        async function load() {
            if (!user?.id) {
                if (active) { setStrategies([]); setLoading(false); }
                return;
            }
            setLoading(true);
            const { data, error } = await supabase
                .from("strategies")
                .select("id,name,workflow_stage,updated_at")
                .eq("user_id", user.id)
                .order("updated_at", { ascending: false })
                .limit(10);
            if (!active) return;
            if (error) {
                console.error("Failed to load strategies:", error);
                setStrategies([]);
            } else {
                setStrategies(data || []);
            }
            setLoading(false);
        }
        load();
        return () => { active = false; };
    }, [user?.id]);

    return (
        <main className="min-h-screen bg-[var(--bg-primary)]">
            <DashboardNavbar ctaLabel="" ctaTo="" />
            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="max-w-3xl">
                    <span className="inline-flex rounded-full border border-[var(--green)]/20 bg-[var(--green)]/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--green)]">
                        Trading Operations
                    </span>
                    <h1 className="mt-6 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">Execution & Monitoring</h1>
                    <p className="mt-4 leading-7 text-[var(--text-secondary)]">
                        Monitor deployment readiness and execution status. Live broker execution is not connected in this build, so no trades are simulated or executed here.
                    </p>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-5">
                        <p className="text-sm text-[var(--text-muted)]">Active strategies</p>
                        <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">0</p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">No live execution connector</p>
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-5">
                        <p className="text-sm text-[var(--text-muted)]">Open positions</p>
                        <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">—</p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">Unavailable until broker connected</p>
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-5">
                        <p className="text-sm text-[var(--text-muted)]">Risk / exposure</p>
                        <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">—</p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">No live exposure data</p>
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-5">
                        <p className="text-sm text-[var(--text-muted)]">Execution alerts</p>
                        <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">0</p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">No active alerts</p>
                    </div>
                </div>

                <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
                    <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <Activity size={18} className="text-[var(--green)]" />
                                <h2 className="text-xl font-semibold text-[var(--text-primary)]">Strategy Deployment Status</h2>
                            </div>
                            <StatusPill>Execution not connected</StatusPill>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                            Strategies can be defined, tested, and prepared in AI Core. Start/pause/stop controls will appear here when a real execution integration is connected.
                        </p>

                        <div className="mt-5 space-y-3">
                            {loading ? (
                                <p className="text-sm text-[var(--text-secondary)]">Loading strategies...</p>
                            ) : strategies.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg-primary)]/40 p-6 text-center">
                                    <p className="font-medium text-[var(--text-primary)]">No strategies yet</p>
                                    <p className="mt-2 text-sm text-[var(--text-secondary)]">Create a strategy in AI Core to prepare it for deployment.</p>
                                </div>
                            ) : (
                                strategies.map((s) => (
                                    <div key={s.id} className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-[var(--text-primary)]">{s.name || "Untitled strategy"}</p>
                                            <p className="mt-1 text-sm text-[var(--text-secondary)]">Stage: {s.workflow_stage || "draft"} • Not deployed</p>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <StatusPill tone="yellow">Not connected</StatusPill>
                                            <button type="button" disabled className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs text-[var(--text-muted)] cursor-not-allowed">
                                                <PlayCircle size={14} /> Start
                                            </button>
                                            <button type="button" disabled className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs text-[var(--text-muted)] cursor-not-allowed">
                                                <PauseCircle size={14} /> Pause
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6">
                            <div className="flex items-center gap-3">
                                <Shield size={18} className="text-[var(--green)]" />
                                <h2 className="text-lg font-semibold text-[var(--text-primary)]">Risk & Controls</h2>
                            </div>
                            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--text-secondary)]">
                                <li>• No live trading is enabled in this build.</li>
                                <li>• Deployment controls require a connected broker/execution adapter.</li>
                                <li>• Use AI Core to validate and backtest before deployment.</li>
                            </ul>
                            <Link to="/dashboard" className="mt-5 inline-flex text-sm font-semibold text-[var(--green)] hover:underline">
                                Open AI Core →
                            </Link>
                        </div>

                        <div className="rounded-3xl border border-yellow-500/20 bg-yellow-500/5 p-6">
                            <div className="flex items-start gap-3">
                                <AlertTriangle size={18} className="mt-0.5 shrink-0 text-yellow-400" />
                                <div>
                                    <h3 className="font-semibold text-[var(--text-primary)]">Execution logs unavailable</h3>
                                    <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                                        Live execution history, orders, positions, and error logs will appear when a broker integration is connected. Nothing is simulated.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}

export default Operations;
