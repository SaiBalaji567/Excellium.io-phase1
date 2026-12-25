import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Bot,
    CreditCard,
    FolderOpen,
    LogOut,
    Mail,
    Save,
    Shield,
    User,
    Wallet,
} from "lucide-react";

import DashboardNavbar from "../../components/dashboard/DashboardNavbar";
import { useAuth } from "../../context/AuthContext";
import {
    getProfile,
    profileFromMetadata,
    saveProfile,
} from "../../services/profileService";

function StatCard({ icon: Icon, label, value, sub }) {
    return (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/60 p-5">
            <div className="flex items-center gap-3 text-[var(--text-muted)]">
                <Icon size={18} />
                <span className="text-sm">{label}</span>
            </div>
            <div className="mt-3 break-words text-2xl font-semibold text-[var(--text-primary)]">{value}</div>
            {sub && <p className="mt-1 text-sm text-[var(--text-secondary)]">{sub}</p>}
        </div>
    );
}

function Profile() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const fallbackProfile = profileFromMetadata(user);
    const [name, setName] = useState(fallbackProfile.name);
    const [accountType, setAccountType] = useState(fallbackProfile.accountType);
    const [balance, setBalance] = useState(fallbackProfile.balance);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        async function load() {
            if (!user?.id) return;
            const profile = await getProfile(user.id);
            if (!active || !profile) return;
            setName(profile.name);
            setAccountType(profile.accountType);
            setBalance(profile.balance);
        }
        load();
        return () => {
            active = false;
        };
    }, [user?.id]);

    const email = user?.email || "";
    const initials = (name || email || "U")
        .split(/[\s@._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join("");

    async function handleSave(e) {
        e.preventDefault();
        setSaving(true);
        setError("");
        setMessage("");

        try {
            const saved = await saveProfile(user?.id, {
                name,
                accountType,
                balance,
            });

            if (saved) {
                setName(saved.name);
                setAccountType(saved.accountType);
                setBalance(saved.balance);
            }
            setMessage("Profile updated.");
        } catch (updateError) {
            setError(updateError.message || "Could not save profile.");
        } finally {
            setSaving(false);
        }
    }

    async function handleSignOut() {
        await signOut();
        navigate("/login", { replace: true });
    }

    return (
        <main className="relative min-h-screen overflow-hidden bg-[var(--bg-primary)]">
            <div className="pointer-events-none absolute left-1/2 top-0 h-[min(600px,92vw)] w-[min(600px,92vw)] -translate-x-1/2 rounded-full bg-[var(--green-tint)] blur-[180px]" />
            <div className="relative z-10">
                <DashboardNavbar ctaLabel="Go to Dashboard" ctaTo="/dashboard" />

                <section className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
                    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span className="inline-flex rounded-full border border-[var(--green-tint-20)] bg-[var(--green-tint)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--green-ink)]">
                                Profile
                            </span>
                            <h1 className="mt-4 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                                Account settings
                            </h1>
                            <p className="mt-2 text-[var(--text-secondary)]">
                                Manage your account details.
                            </p>
                        </div>

                        <button
                            onClick={handleSignOut}
                            className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/15"
                        >
                            <LogOut size={16} />
                            Sign out
                        </button>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                        <form
                            onSubmit={handleSave}
                            className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-5 sm:p-8"
                        >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--green-tint-30)] bg-[var(--green-tint)] text-xl font-bold text-[var(--green-ink)] sm:h-20 sm:w-20 sm:text-2xl">
                                    {initials || <User />}
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
                                        {name || "Your name"}
                                    </h2>
                                    <p className="break-all text-[var(--text-secondary)]">{email}</p>
                                </div>
                            </div>

                            <div className="mt-8 grid gap-5 sm:grid-cols-2">
                                <label className="text-sm text-[var(--text-secondary)]">
                                    Full name
                                    <div className="mt-2 flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 focus-within:border-[var(--green)]">
                                        <User size={16} className="shrink-0 text-[var(--text-muted)]" />
                                        <input
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Your name"
                                            className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none"
                                        />
                                    </div>
                                </label>

                                <label className="text-sm text-[var(--text-secondary)]">
                                    Email
                                    <div className="mt-2 flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 opacity-80">
                                        <Mail size={16} className="shrink-0 text-[var(--text-muted)]" />
                                        <input
                                            value={email}
                                            disabled
                                            className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none"
                                        />
                                    </div>
                                </label>

                                <label className="text-sm text-[var(--text-secondary)]">
                                    Account type
                                    <select
                                        value={accountType}
                                        onChange={(e) => {
                                            const next = e.target.value;
                                            setAccountType(next);
                                            if (next === "demo" && (!balance || Number(balance) === 0)) {
                                                setBalance(10000);
                                            }
                                        }}
                                        className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--green)]"
                                    >
                                        <option value="demo">Demo</option>
                                        <option value="live">Live</option>
                                    </select>
                                </label>

                                <label className="text-sm text-[var(--text-secondary)]">
                                    Balance (USD)
                                    <div className="mt-2 flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 focus-within:border-[var(--green)]">
                                        <Wallet size={16} className="shrink-0 text-[var(--text-muted)]" />
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={balance}
                                            onChange={(e) => setBalance(e.target.value)}
                                            className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none"
                                        />
                                    </div>
                                </label>
                            </div>

                            {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
                            {message && <p className="mt-4 text-sm text-[var(--green-ink)]">{message}</p>}

                            <button
                                type="submit"
                                disabled={saving}
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--green)] px-5 py-3 font-semibold text-black transition hover:scale-[1.01] disabled:opacity-60"
                            >
                                <Save size={16} />
                                {saving ? "Saving..." : "Save profile"}
                            </button>
                        </form>

                        <div className="space-y-6">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <StatCard
                                    icon={Shield}
                                    label="Account mode"
                                    value={accountType === "live" ? "Live" : "Demo"}
                                    sub={accountType === "live" ? "Real execution mode" : "Safe testing mode"}
                                />
                                <StatCard
                                    icon={CreditCard}
                                    label="Balance"
                                    value={`$${Number(balance || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
                                    sub="Account balance"
                                />
                            </div>

                            <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6">
                                <div className="flex items-center gap-3">
                                    <Bot size={20} className="text-[var(--green-ink)]" />
                                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                                        Connected Brokers
                                    </h3>
                                </div>
                                <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                                    No broker connected yet. Broker auto-execution setup will appear here.
                                </p>
                                <div className="mt-4 rounded-xl border border-dashed border-[var(--border)] px-4 py-4 text-sm text-[var(--text-muted)]">
                                    Coming next: connect your first broker for automated trade execution.
                                </div>
                            </div>

                            <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-6">
                                <div className="flex items-center gap-3">
                                    <FolderOpen size={20} className="text-[var(--green-ink)]" />
                                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                                        Saved Strategies
                                    </h3>
                                </div>
                                <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                                    Access your strategy workspace and continue where you left off.
                                </p>
                                <Link
                                    to="/dashboard"
                                    className="mt-4 inline-flex text-sm font-semibold text-[var(--green-ink)] hover:underline"
                                >
                                    Open strategy builder →
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}

export default Profile;
