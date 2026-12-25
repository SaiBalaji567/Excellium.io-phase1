import { Link } from "react-router-dom";
import Container from "../../common/Container/Container";
import { useAuth } from "../../../context/AuthContext";

function Footer({ variant = "auto" }) {
    const { user } = useAuth();
    const isApp = variant === "app" || (variant === "auto" && Boolean(user));

    return (
        <footer className="mt-auto border-t border-[var(--border)] bg-[var(--bg-primary)]">
            <Container>
                <div className="py-14 sm:py-16">
                    <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-4">
                        <div>
                            <h2 className="font-mono text-2xl font-bold tracking-[0.18em] text-[var(--text-primary)] sm:text-3xl">
                                EXCELLIUM
                            </h2>
                            <p className="mt-5 max-w-sm leading-7 text-[var(--text-secondary)]">
                                {isApp
                                    ? "Build, test, and manage your trading strategies."
                                    : "Build and test trading strategies with AI."}
                            </p>
                        </div>

                        {isApp ? (
                            <>
                                <div>
                                    <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                                        Platform
                                    </h3>
                                    <nav className="flex flex-col gap-3">
                                        <Link to="/home" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Home</Link>
                                        <Link to="/dashboard" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">AI Core</Link>
                                        <Link to="/operations" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Operations</Link>
                                        <Link to="/wallet" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Wallet</Link>
                                        <Link to="/profile" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Profile</Link>
                                    </nav>
                                </div>

                                <div>
                                    <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                                        Resources
                                    </h3>
                                    <nav className="flex flex-col gap-3">
                                        <a href="mailto:support@excellium.io" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Support</a>
                                        <a href="mailto:support@excellium.io?subject=Excellium%20Documentation%20Request" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Documentation</a>
                                        <Link to="/privacy" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Privacy Policy</Link>
                                        <Link to="/terms" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Terms of Service</Link>
                                    </nav>
                                </div>

                                <div>
                                    <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                                        Account
                                    </h3>
                                    <nav className="flex flex-col gap-3">
                                        <Link to="/profile" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Profile</Link>
                                        <Link to="/wallet" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Wallet</Link>
                                        <a href="mailto:support@excellium.io?subject=Excellium%20Support" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Contact</a>
                                    </nav>
                                </div>
                            </>
                        ) : (
                            <>
                                <div>
                                    <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                                        Product
                                    </h3>
                                    <nav className="flex flex-col gap-3">
                                        <Link to="/" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Home</Link>
                                        <a href="/#features" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Features</a>
                                        <a href="/#faq" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">FAQ</a>
                                    </nav>
                                </div>

                                <div>
                                    <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                                        Account
                                    </h3>
                                    <nav className="flex flex-col gap-3">
                                        <Link to="/login" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Log in</Link>
                                        <Link to="/signup" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Sign up</Link>
                                    </nav>
                                </div>

                                <div>
                                    <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                                        Legal & Support
                                    </h3>
                                    <nav className="flex flex-col gap-3">
                                        <a href="mailto:support@excellium.io" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Support</a>
                                        <Link to="/privacy" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Privacy Policy</Link>
                                        <Link to="/terms" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green-ink)]">Terms of Service</Link>
                                    </nav>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-center">
                        <p className="text-sm text-[var(--text-muted)]">
                            © 2026 Excellium. All rights reserved.
                        </p>
                    </div>
                </div>
            </Container>
        </footer>
    );
}

export default Footer;