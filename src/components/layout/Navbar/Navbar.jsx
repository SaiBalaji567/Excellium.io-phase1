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
        <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[color:rgba(11,15,19,0.8)] backdrop-blur-xl">
            <Container>
                <div className="flex h-20 items-center justify-between gap-4">
                    <Link
                        to="/"
                        className="min-w-0 font-mono text-xl font-bold tracking-[0.16em] text-[var(--text-primary)] transition-colors duration-300 hover:text-[var(--green)] sm:text-2xl sm:tracking-[0.2em]"
                        onClick={close}
                    >
                        EXCELLIUM
                    </Link>

                    <div className="hidden items-center gap-6 md:flex">
                        <a href="#features" className="text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]">Features</a>
                        <a href="#roadmap" className="text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]">Roadmap</a>
                        {!user ? (
                            <>
                                <Link to="/login" className="text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]">Sign in</Link>
                                <Link to="/signup">
                                    <Button>Get Started</Button>
                                </Link>
                            </>
                        ) : (
                            <Link to="/home">
                                <Button>Open App</Button>
                            </Link>
                        )}
                    </div>

                    <button
                        type="button"
                        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={open}
                        aria-controls="mobile-nav"
                        onClick={() => setOpen((v) => !v)}
                        className="inline-flex rounded-xl border border-[var(--border)] bg-transparent p-3 transition-all duration-300 hover:border-[var(--green)] hover:bg-[var(--bg-card)] md:hidden"
                    >
                        {open ? <X size={22} className="text-[var(--text-primary)]" /> : <Menu size={22} className="text-[var(--text-primary)]" />}
                    </button>
                </div>

                {open && (
                    <nav
                        id="mobile-nav"
                        className="border-t border-[var(--border)] py-4 md:hidden"
                    >
                        <div className="flex flex-col gap-3">
                            <a href="#features" onClick={close} className="rounded-lg px-2 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]">Features</a>
                            <a href="#roadmap" onClick={close} className="rounded-lg px-2 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]">Roadmap</a>
                            {!user ? (
                                <>
                                    <Link to="/login" onClick={close} className="rounded-lg px-2 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]">Sign in</Link>
                                    <Link to="/signup" onClick={close} className="pt-2">
                                        <Button className="w-full">Get Started</Button>
                                    </Link>
                                </>
                            ) : (
                                <Link to="/home" onClick={close} className="pt-2">
                                    <Button className="w-full">Open App</Button>
                                </Link>
                            )}
                        </div>
                    </nav>
                )}
            </Container>
        </header>
    );
}

export default Navbar;