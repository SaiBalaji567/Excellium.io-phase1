import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { CircleUserRound, Menu, X } from "lucide-react";

function DashboardNavbar({ ctaLabel = "Open Builder", ctaTo = "/dashboard" }) {
    const [open, setOpen] = useState(false);

    const navClass = ({ isActive }) =>
        `text-sm font-medium transition-colors duration-300 ${
            isActive
                ? "text-[var(--green-ink)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        }`;

    const close = () => setOpen(false);

    return (
        <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface-glass-strong)] backdrop-blur-xl">
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <div className="flex min-w-0 items-center gap-4 sm:gap-8">
                    <Link
                        to="/home"
                        onClick={close}
                        className="min-w-0 font-mono text-lg font-bold tracking-[0.14em] text-[var(--text-primary)] transition-colors duration-300 hover:text-[var(--green-ink)] sm:text-2xl sm:tracking-[0.2em]"
                    >
                        EXCELLIUM
                    </Link>

                    <nav className="hidden items-center gap-6 md:flex">
                        <NavLink to="/home" className={navClass}>
                            Home
                        </NavLink>
                        <NavLink to="/dashboard" className={navClass}>
                            AI Core
                        </NavLink>
                        <NavLink to="/operations" className={navClass}>
                            Operations
                        </NavLink>
                        <NavLink to="/wallet" className={navClass}>
                            Wallet
                        </NavLink>
                    </nav>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    {ctaLabel && ctaTo ? (
                        <Link
                            to={ctaTo}
                            className="hidden rounded-xl bg-[var(--green)] px-4 py-2.5 text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.02] sm:inline-flex"
                        >
                            {ctaLabel}
                        </Link>
                    ) : null}

                    <Link
                        to="/profile"
                        aria-label="Open profile"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-all duration-300 hover:border-[var(--green)] hover:bg-[var(--green-tint)] hover:text-[var(--green-ink)] sm:h-11 sm:w-11"
                    >
                        <CircleUserRound size={22} />
                    </Link>

                    <button
                        type="button"
                        aria-label={open ? "Close menu" : "Open menu"}
                        aria-expanded={open}
                        aria-controls="auth-mobile-nav"
                        onClick={() => setOpen((v) => !v)}
                        className="inline-flex rounded-xl border border-[var(--border)] bg-transparent p-2.5 text-[var(--text-primary)] transition-all duration-300 hover:border-[var(--green)] md:hidden"
                    >
                        {open ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {open && (
                <nav id="auth-mobile-nav" className="border-t border-[var(--border)] px-4 py-4 md:hidden">
                    <div className="mx-auto flex max-w-7xl flex-col gap-2">
                        <NavLink to="/home" className={navClass} onClick={close}>
                            Home
                        </NavLink>
                        <NavLink to="/dashboard" className={navClass} onClick={close}>
                            AI Core
                        </NavLink>
                        <NavLink to="/operations" className={navClass} onClick={close}>
                            Operations
                        </NavLink>
                        <NavLink to="/wallet" className={navClass} onClick={close}>
                            Wallet
                        </NavLink>
                        {ctaLabel && ctaTo ? (
                            <Link
                                to={ctaTo}
                                onClick={close}
                                className="mt-2 inline-flex items-center justify-center rounded-xl bg-[var(--green)] px-4 py-2.5 text-sm font-semibold text-black"
                            >
                                {ctaLabel}
                            </Link>
                        ) : null}
                    </div>
                </nav>
            )}
        </header>
    );
}

export default DashboardNavbar;