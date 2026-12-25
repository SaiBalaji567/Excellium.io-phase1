import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    ArrowUpRight,
    Landmark,
    LineChart,
    Shield,
    Wallet as WalletIcon,
} from "lucide-react";

import DashboardNavbar from "../../components/dashboard/DashboardNavbar";
import Footer from "../../components/layout/Footer/Footer";
import { useAuth } from "../../context/AuthContext";
import { loadPaperAccounts, loadPaperTrades } from "../../services/paperService";
import { getProfile, profileFromMetadata } from "../../services/profileService";

function InfoRow({ label, value }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] py-3 last:border-b-0">
            <span className="text-sm text-[var(--text-muted)]">{label}</span>
            <span className="text-sm font-medium text-[var(--text-primary)]">{value}</span>
        </div>
    );
}

function Wallet() {
    const { user } = useAuth();
    const fallbackProfile = profileFromMetadata(user);
    const [profile, setProfile] = useState(fallbackProfile);

    useEffect(() => {
        let active = true;
        async function load() {
            if (!user?.id) return;
            const nextProfile = await getProfile(user.id);
            if (active && nextProfile) setProfile(nextProfile);
        }
        load();
        return () => {
            active = false;
        };
    }, [user?.id]);

    const { accountType, balance, name } = profile;
    const isLive = accountType === "live";
    const [paperAccounts, setPaperAccounts] = useState([]);
    const [paperTrades, setPaperTrades] = useState([]);

    useEffect(() => {
        let active = true;
        async function loadPaper() {
            if (!user?.id) return;
            const [accountRes, tradeRes] = await Promise.all([
                loadPaperAccounts(user.id),
                loadPaperTrades(user.id, 100),
            ]);
            if (!active) return;
            setPaperAccounts(accountRes.error ? [] : accountRes.data || []);
            setPaperTrades(tradeRes.error ? [] : tradeRes.data || []);
        }
        loadPaper();
        return () => {
            active = false;
        };
    }, [user?.id]);

    const paperEquity = paperAccounts.reduce(
        (sum, account) => sum + (Number(account.equity) || 0),
        0
    );
    const openPositions = paperTrades.filter((t) => t.status === "open").length;
    const realizedPnl = paperTrades
        .filter((t) => t.status === "closed")
        .reduce((sum, trade) => sum + (Number(trade.pnl) || 0), 0);

    return (
        <main className="relative min-h-screen overflow-hidden bg-[var(--bg-primary)]">
            <div className="pointer-events-none absolute left-1/2 top-0 h-[min(600px,92vw)] w-[min(600px,92vw)] -translate-x-1/2 rounded-full bg-[var(--green-tint)] blur-[180px]" />
            <div className="relative z-10 flex min-h-screen flex-col">
                <DashboardNavbar ctaLabel="Start Trading" ctaTo="/dashboard" />

                <section className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
                    <div className="max-w-3xl">
                        <span className="inline-flex rounded-full border border-[var(--green-tint-20)] bg-[var(--green-tint)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--green-ink)]">
                            Wallet
                        </span>
                        <h1 className="mt-6 text-[clamp(2rem,6vw,3.25rem)] font-bold leading-tight text-[var(--text-primary)]">
                            Account wallet
                        </h1>
                        <p className="mt-4 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">
                            {isLive ? "View your live account balance." : "View your demo balance."}
                        </p>
                    </div>

                    <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                        <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6 sm:p-8">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm text-[var(--text-muted)]">Available balance</p>
                                    <p className="mt-3 text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
                                        ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </p>
                                </div>
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--green-tint-25)] bg-[var(--green-tint)] text-[var(--green-ink)]">
                                    <WalletIcon size={24} />
                                </div>
                            </div>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${isLive ? "bg-red-500/10 text-red-400" : "bg-[var(--green-tint)] text-[var(--green-ink)]"}`}>
                                    {isLive ? "Live account" : "Demo account"}
                                </span>
                                <span className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-secondary)]">
                                    {isLive ? "Real funds (account setting)" : "Practice funds (no real money)"}
                                </span>
                            </div>

                            <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/40 p-5">
                                <InfoRow label="Account owner" value={name} />
                                <InfoRow label="Email" value={user?.email || "—"} />
                                <InfoRow label="Account mode" value={isLive ? "Live" : "Demo"} />
                                <InfoRow label="Balance source" value={isLive ? "Profile account setting" : "Demo profile balance"} />
                            </div>

                            <div className="mt-6">
                                <Link to="/profile" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--green-ink)] hover:underline">
                                    Manage account settings
                                    <ArrowUpRight size={14} />
                                </Link>
                            </div>
                        </div>

                        <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6 sm:p-8">
                            <div className="flex items-center gap-3">
                                <Landmark size={20} className="text-[var(--green-ink)]" />
                                <h2 className="text-xl font-semibold text-[var(--text-primary)]">Deposit / Withdrawal</h2>
                            </div>
                            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                                Deposits and withdrawals are not available yet.
                            </p>

                            <div className="mt-6 space-y-4">
                                <label className="block text-sm text-[var(--text-secondary)]">
                                    Amount (USD)
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="0.00"
                                        disabled
                                        className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] opacity-70 outline-none"
                                    />
                                </label>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <button type="button" disabled className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm font-medium text-[var(--text-muted)] cursor-not-allowed">
                                        Deposit (Unavailable)
                                    </button>
                                    <button type="button" disabled className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm font-medium text-[var(--text-muted)] cursor-not-allowed">
                                        Withdraw (Unavailable)
                                    </button>
                                </div>
                                <div className="rounded-xl border border-[var(--green-tint-20)] bg-[var(--green-tint-soft)] p-4 text-sm leading-6 text-[var(--text-secondary)]">
                                    <div className="flex items-start gap-2">
                                        <Shield size={16} className="mt-0.5 shrink-0 text-[var(--green-ink)]" />
                                        <p>
                                            {isLive
                                                ? "Live mode is on, but payments are not connected yet."
                                                : "Demo mode uses practice money only."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6 sm:p-8">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <LineChart size={20} className="text-[var(--green-ink)]" />
                                <h2 className="text-xl font-semibold text-[var(--text-primary)]">Paper trading</h2>
                            </div>
                            <Link
                                to="/operations"
                                className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--green-ink)] hover:underline"
                            >
                                Open operations
                                <ArrowRight size={14} />
                            </Link>
                        </div>
                        <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--text-secondary)]">
                            Paper trading uses simulated money on real market candles. It is separate from the profile balance above and never sends broker orders.
                        </p>

                        <div className="mt-6 grid gap-4 sm:grid-cols-3">
                            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/40 p-5">
                                <p className="text-sm text-[var(--text-muted)]">Paper equity</p>
                                <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
                                    ${paperEquity.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                </p>
                                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                                    {paperAccounts.length} deployment(s)
                                </p>
                            </div>
                            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/40 p-5">
                                <p className="text-sm text-[var(--text-muted)]">Open positions</p>
                                <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">{openPositions}</p>
                                <p className="mt-1 text-xs text-[var(--text-secondary)]">Simulated and monitored 24/7</p>
                            </div>
                            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/40 p-5">
                                <p className="text-sm text-[var(--text-muted)]">Realized P&amp;L</p>
                                <p
                                    className={`mt-2 text-2xl font-semibold ${
                                        realizedPnl > 0
                                            ? "text-[var(--green-ink)]"
                                            : realizedPnl < 0
                                              ? "text-red-300"
                                              : "text-[var(--text-primary)]"
                                    }`}
                                >
                                    {realizedPnl > 0 ? "+" : ""}$
                                    {Math.abs(realizedPnl).toLocaleString(undefined, {
                                        maximumFractionDigits: 2,
                                    })}
                                </p>
                                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                                    {paperTrades.filter((t) => t.status === "closed").length} closed trade(s)
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6 sm:p-8">
                        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Transaction history</h2>
                        <p className="mt-2 text-sm text-[var(--text-secondary)]">Deposits, withdrawals, and wallet adjustments will appear here.</p>

                        <div className="mt-5 overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead className="text-[var(--text-muted)]">
                                    <tr className="border-b border-[var(--border)]">
                                        <th className="py-3 pr-4 font-medium">Date</th>
                                        <th className="py-3 pr-4 font-medium">Type</th>
                                        <th className="py-3 pr-4 font-medium">Amount</th>
                                        <th className="py-3 pr-4 font-medium">Status</th>
                                        <th className="py-3 font-medium">Reference</th>
                                    </tr>
                                </thead>
                            </table>
                        </div>

                        <div className="mt-4 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg-primary)]/40 px-5 py-8 text-center">
                            <p className="font-medium text-[var(--text-primary)]">No transactions yet</p>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--text-secondary)]">
                                Transaction history is empty. Real transaction records will appear when wallet processing is connected.
                            </p>
                        </div>
                    </div>
                </section>

                <Footer />
            </div>
        </main>
    );
}

export default Wallet;
