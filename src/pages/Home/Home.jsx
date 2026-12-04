import { Link } from "react-router-dom";
import { ArrowRight, Bot, Code2, LineChart, ShieldCheck, Workflow, Zap } from "lucide-react";

import DashboardNavbar from "../../components/dashboard/DashboardNavbar";
import { useAuth } from "../../context/AuthContext";

const SERVICES = [
    {
        id: "codegen",
        icon: Code2,
        title: "AI Strategy Code Generation",
        description:
            "Turn plain-English trading ideas into Pine Script v6 or MQL5 strategies with AI, review, and backtest before export.",
        status: "Live",
        to: "/dashboard",
        cta: "Open Builder",
        featured: true,
    },
    {
        id: "automation",
        icon: Bot,
        title: "Trade Automation",
        description:
            "Connect your broker, deploy approved strategies, and automate execution with risk controls and monitoring.",
        status: "Coming Soon",
        to: "/profile",
        cta: "Set Up Profile",
        featured: true,
    },
    {
        id: "review",
        icon: ShieldCheck,
        title: "AI Strategy Interpretation & Review",
        description:
            "Multi-agent analysis reviews your strategy for clarity, risk, and execution issues before you backtest.",
        status: "Live",
        to: "/dashboard",
        cta: "Start Review",
        featured: false,
    },
    {
        id: "backtest",
        icon: LineChart,
        title: "Historical Backtesting & Reports",
        description:
            "Run proxy backtests on real historical data and get performance reports grounded in actual results.",
        status: "Live",
        to: "/dashboard",
        cta: "Run Backtest",
        featured: false,
    },
    {
        id: "workflow",
        icon: Workflow,
        title: "Strategy Workflow",
        description:
            "Move from idea to validated plan to code in a guided workflow with clear approvals at every stage.",
        status: "Live",
        to: "/dashboard",
        cta: "View Workflow",
        featured: false,
    },
    {
        id: "risk",
        icon: Zap,
        title: "Risk Controls & Guardrails",
        description:
            "Built-in tight risk defaults, warnings, and execution checks to keep strategies disciplined.",
        status: "Live",
        to: "/dashboard",
        cta: "Explore",
        featured: false,
    },
];

function ServiceCard({ service }) {
    const Icon = service.icon;
    const featured = service.featured;

    return (
        <div
            className={`group relative overflow-hidden rounded-3xl border p-8 transition-all duration-300 hover:-translate-y-1 ${
                featured
                    ? "border-[var(--green)]/35 bg-[var(--green)]/[0.07] shadow-[0_0_0_1px_rgba(34,197,94,0.08)]"
                    : "border-[var(--border)] bg-[var(--bg-secondary)]/55 hover:border-[var(--green)]/30"
            }`}
        >
            {featured && (
                <div className="absolute right-4 top-4 rounded-full bg-[var(--green)]/15 px-3 py-1 text-xs font-semibold text-[var(--green)]">
                    Featured
                </div>
            )}

            <div
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                    featured
                        ? "border-[var(--green)]/30 bg-[var(--green)]/15 text-[var(--green)]"
                        : "border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                }`}
            >
                <Icon size={24} />
            </div>

            <div className="mt-6 flex items-center gap-3">
                <h3 className="text-2xl font-semibold text-[var(--text-primary)]">
                    {service.title}
                </h3>
            </div>

            <span
                className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    service.status === "Live"
                        ? "bg-[var(--green)]/10 text-[var(--green)]"
                        : "bg-[var(--bg-primary)] text-[var(--text-muted)]"
                }`}
            >
                {service.status}
            </span>

            <p className="mt-5 leading-7 text-[var(--text-secondary)]">
                {service.description}
            </p>

            <Link
                to={service.to}
                className={`mt-8 inline-flex items-center gap-2 text-sm font-semibold transition-all duration-300 group-hover:gap-3 ${
                    featured ? "text-[var(--green)]" : "text-[var(--text-primary)]"
                }`}
            >
                {service.cta}
                <ArrowRight size={16} />
            </Link>
        </div>
    );
}

function Home() {
    const { user } = useAuth();
    const name =
        user?.user_metadata?.name ||
        user?.email?.split("@")[0] ||
        "Trader";

    return (
        <main className="relative min-h-screen overflow-hidden bg-[var(--bg-primary)]">
            <div className="pointer-events-none absolute left-1/2 top-0 h-[min(600px,92vw)] w-[min(600px,92vw)] -translate-x-1/2 rounded-full bg-[var(--green)]/10 blur-[180px]" />
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                style={{
                    backgroundImage: `
                        linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)
                    `,
                    backgroundSize: "40px 40px",
                }}
            />

            <div className="relative z-10">
                <DashboardNavbar ctaLabel="Create Strategy" ctaTo="/dashboard" />

                <section className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
                    <div className="max-w-3xl">
                        <span className="inline-flex rounded-full border border-[var(--green)]/20 bg-[var(--green)]/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--green)]">
                            Excellium Home
                        </span>
                        <h1 className="mt-6 text-[clamp(2rem,7vw,3.75rem)] font-bold leading-tight text-[var(--text-primary)]">
                            Welcome back, {name}.
                            <br />
                            Build, test, and automate.
                        </h1>
                        <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">
                            Choose a service to get started. Code generation and trade automation
                            are your core workflows — from idea to execution.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
                            <Link
                                to="/dashboard"
                                className="inline-flex items-center gap-2 rounded-2xl bg-[var(--green)] px-6 py-3.5 font-semibold text-black transition-all duration-300 hover:scale-[1.02]"
                            >
                                Go to Dashboard
                                <ArrowRight size={18} />
                            </Link>
                            <Link
                                to="/profile"
                                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-3.5 font-semibold text-[var(--text-primary)] transition-all duration-300 hover:border-[var(--green)]/40"
                            >
                                View Profile
                            </Link>
                        </div>
                    </div>

                    <div className="mt-16">
                        <div className="mb-8 flex items-end justify-between gap-4">
                            <div>
                                <h2 className="text-3xl font-semibold text-[var(--text-primary)]">
                                    Platform Services
                                </h2>
                                <p className="mt-2 text-[var(--text-secondary)]">
                                    Everything Excellium offers — built around AI strategy generation and automation.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {SERVICES.map((service) => (
                                <ServiceCard key={service.id} service={service} />
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}

export default Home;
