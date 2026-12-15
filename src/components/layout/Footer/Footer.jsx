import { Link } from "react-router-dom";
import Container from "../../common/Container/Container";
import { useAuth } from "../../../context/AuthContext";

const publicCopy = "Describe a strategy, test its rules, and monitor paper trading in one workspace.";
const appCopy = "Build, test, and manage your trading strategies.";

function FooterHeading({ children }) {
    return (
        <h3 className="mb-4 text-sm font-medium text-[var(--text-primary)]">
            {children}
        </h3>
    );
}

function FooterLink({ to, children, href }) {
    const className = "text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--green)]";
    if (href) {
        return <a href={href} className={className}>{children}</a>;
    }
    return <Link to={to} className={className}>{children}</Link>;
}

function Footer({ variant = "auto" }) {
    const { user } = useAuth();
    const isApp = variant === "app" || (variant === "auto" && Boolean(user));

    return (
        <footer className="mt-auto border-t border-[var(--border)] bg-[var(--bg-primary)]">
            <Container>
                <div className="py-12 sm:py-16">
                    <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-4">
                        <div>
                            <h2 className="font-mono text-lg font-medium tracking-[0.12em] text-[var(--text-primary)]">
                                EXCELLIUM
                            </h2>
                            <p className="mt-4 max-w-sm text-sm leading-6 text-[var(--text-secondary)]">
                                {isApp ? appCopy : publicCopy}
                            </p>
                        </div>

                        {isApp ? (
                            <>
                                <div>
                                    <FooterHeading>Platform</FooterHeading>
                                    <nav className="flex flex-col gap-3">
                                        <FooterLink to="/home">Home</FooterLink>
                                        <FooterLink to="/dashboard">AI Core</FooterLink>
                                        <FooterLink to="/operations">Operations</FooterLink>
                                        <FooterLink to="/wallet">Wallet</FooterLink>
                                        <FooterLink to="/profile">Profile</FooterLink>
                                    </nav>
                                </div>

                                <div>
                                    <FooterHeading>Resources</FooterHeading>
                                    <nav className="flex flex-col gap-3">
                                        <FooterLink href="mailto:support@excellium.io">Support</FooterLink>
                                        <FooterLink href="mailto:support@excellium.io?subject=Excellium%20Documentation%20Request">Documentation</FooterLink>
                                        <FooterLink to="/privacy">Privacy policy</FooterLink>
                                        <FooterLink to="/terms">Terms of service</FooterLink>
                                    </nav>
                                </div>

                                <div>
                                    <FooterHeading>Account</FooterHeading>
                                    <nav className="flex flex-col gap-3">
                                        <FooterLink to="/profile">Profile</FooterLink>
                                        <FooterLink to="/wallet">Wallet</FooterLink>
                                        <FooterLink href="mailto:support@excellium.io?subject=Excellium%20Support">Contact</FooterLink>
                                    </nav>
                                </div>
                            </>
                        ) : (
                            <>
                                <div>
                                    <FooterHeading>Product</FooterHeading>
                                    <nav className="flex flex-col gap-3">
                                        <FooterLink to="/">Home</FooterLink>
                                        <FooterLink href="/#features">Features</FooterLink>
                                        <FooterLink href="/#faq">FAQ</FooterLink>
                                    </nav>
                                </div>

                                <div>
                                    <FooterHeading>Account</FooterHeading>
                                    <nav className="flex flex-col gap-3">
                                        <FooterLink to="/login">Log in</FooterLink>
                                        <FooterLink to="/signup">Sign up</FooterLink>
                                    </nav>
                                </div>

                                <div>
                                    <FooterHeading>Legal and support</FooterHeading>
                                    <nav className="flex flex-col gap-3">
                                        <FooterLink href="mailto:support@excellium.io">Support</FooterLink>
                                        <FooterLink to="/privacy">Privacy policy</FooterLink>
                                        <FooterLink to="/terms">Terms of service</FooterLink>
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
