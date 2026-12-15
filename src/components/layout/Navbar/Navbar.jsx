import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Button from "../../common/Button/Button";
import Container from "../../common/Container/Container";
import { useAuth } from "../../../context/AuthContext";

function Navbar() {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);

    const close = () => setOpen(false);

    return (
        <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg-primary)]">
            <Container>
                <div className="flex h-16 items-center justify-between gap-4">
                    <Link
                        to="/"
                        className="min-w-0 font-mono text-lg font-medium tracking-[0.12em] text-[var(--text-primary)] transition-colors hover:text-[var(--green)]"
                        onClick={close}
                    >
                        EXCELLIUM
                    </Link>

                    <div className="hidden items-center gap-6 md:flex">
                        <a href="#features" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">Features</a>
                        <a href="#faq" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">FAQ</a>
                        {!user ? (
                            <>
                                <Link to="/login" className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">Sign in</Link>
                                <Link to="/signup">
                                    <Button>Get started</Button>
                                </Link>
                            </>
                        ) : null}
                    </div>

                    <button
                        type="button"
                        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={open}
                        aria-controls="mobile-nav"
                        onClick={() => setOpen((v) => !v)}
                        className="inline-flex rounded-lg border border-[var(--border)] p-2 transition-colors hover:border-[var(--text-muted)] md:hidden"
                    >
                        {open ? <X size={18} className="text-[var(--text-primary)]" /> : <Menu size={18} className="text-[var(--text-primary)]" />}
                    </button>
                </div>

                {open && (
                    <nav
                        id="mobile-nav"
                        className="border-t border-[var(--border)] py-4 md:hidden"
                    >
                        <div className="flex flex-col gap-2">
                            <a href="#features" onClick={close} className="rounded-lg px-2 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Features</a>
                            <a href="#faq" onClick={close} className="rounded-lg px-2 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]">FAQ</a>
                            {!user ? (
                                <>
                                    <Link to="/login" onClick={close} className="rounded-lg px-2 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Sign in</Link>
                                    <Link to="/signup" onClick={close} className="pt-2">
                                        <Button className="w-full">Get started</Button>
                                    </Link>
                                </>
                            ) : null}
                        </div>
                    </nav>
                )}
            </Container>
        </header>
    );
}

export default Navbar;
