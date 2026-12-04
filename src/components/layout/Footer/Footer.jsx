import { Link } from "react-router-dom";
import Container from "../../common/Container/Container";

function Footer() {
    return (
        <footer className="border-t border-[var(--border)] bg-[var(--bg-primary)]">
            <Container>
                <div className="py-14 sm:py-16">
                    <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-4">
                        <div>
                            <h2 className="font-mono text-2xl font-bold tracking-[0.18em] text-[var(--text-primary)] sm:text-3xl">
                                EXCELLIUM
                            </h2>
                            <p className="mt-5 max-w-sm leading-7 text-[var(--text-secondary)]">
                                AI-powered trading intelligence for building, testing, and deploying
                                disciplined strategies with clarity.
                            </p>
                        </div>

                        <div>
                            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                                Navigation
                            </h3>
                            <nav className="flex flex-col gap-3">
                                <Link to="/" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Home</Link>
                                <Link to="/home" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Dashboard</Link>
                                <Link to="/dashboard" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Strategy Builder</Link>
                                <Link to="/profile" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Profile</Link>
                            </nav>
                        </div>

                        <div>
                            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                                Product
                            </h3>
                            <nav className="flex flex-col gap-3">
                                <a href="/#features" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Features</a>
                                <a href="/#roadmap" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Roadmap</a>
                                <a href="/#faq" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">FAQ</a>
                                <Link to="/dashboard" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">AI Core</Link>
                                <Link to="/wallet" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Wallet</Link>
                            </nav>
                        </div>

                        <div>
                            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                                Docs & Support
                            </h3>
                            <nav className="flex flex-col gap-3">
                                <a href="mailto:support@excellium.io" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Support</a>
                                <a href="mailto:support@excellium.io?subject=Excellium%20Documentation%20Request" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Documentation</a>
                                <Link to="/privacy" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Privacy Policy</Link>
                                <Link to="/terms" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]">Terms of Service</Link>
                            </nav>
                        </div>
                    </div>

                    <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-center">
                        <p className="text-sm text-[var(--text-muted)]">
                            © 2026 Excellium. All rights reserved.
                        </p>
                        <p className="text-sm text-[var(--text-muted)]">
                            Build • Backtest • Optimize • Deploy
                        </p>
                    </div>
                </div>
            </Container>
        </footer>
    );
}

export default Footer;