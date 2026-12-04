import { Link, NavLink } from "react-router-dom";
import { CircleUserRound } from "lucide-react";

function DashboardNavbar({ ctaLabel = "Open Builder", ctaTo = "/dashboard" }) {
    const navClass = ({ isActive }) =>
        `text-sm font-medium transition-colors duration-300 ${
            isActive
                ? "text-[var(--green)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        }`;

    return (
        <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[rgba(8,12,16,0.85)] backdrop-blur-xl">
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-8">
                <div className="flex items-center gap-8">
                    <Link
                        to="/home"
                        className="font-mono text-2xl font-bold tracking-[0.2em] text-[var(--text-primary)] transition-colors duration-300 hover:text-[var(--green)]"
                    >
                        EXCELLIUM
                    </Link>

                    <nav className="hidden items-center gap-6 md:flex">
                        <NavLink to="/home" className={navClass}>
                            Home
                        </NavLink>
                        <NavLink to="/dashboard" className={navClass}>
                            Builder
                        </NavLink>
                    </nav>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        to={ctaTo}
                        className="hidden rounded-xl bg-[var(--green)] px-4 py-2.5 text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.02] sm:inline-flex"
                    >
                        {ctaLabel}
                    </Link>

                    <Link
                        to="/profile"
                        aria-label="Open profile"
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-all duration-300 hover:border-[var(--green)] hover:bg-[var(--green)]/10 hover:text-[var(--green)]"
                    >
                        <CircleUserRound size={22} />
                    </Link>
                </div>
            </div>
        </header>
    );
}

export default DashboardNavbar;