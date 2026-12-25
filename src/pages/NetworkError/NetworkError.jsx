import { Link } from "react-router-dom";
import { WifiOff } from "lucide-react";

function NetworkError() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-6 py-16">
            <div className="w-full max-w-lg text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--green-ink)]">
                    <WifiOff size={24} />
                </div>
                <p className="mt-6 font-mono text-sm font-semibold uppercase tracking-[0.3em] text-[var(--green-ink)]">
                    Network error
                </p>
                <h1 className="mt-4 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                    Connection problem
                </h1>
                <p className="mt-4 leading-7 text-[var(--text-secondary)]">
                    We couldn’t reach the server. Check your internet connection and try again.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="rounded-2xl bg-[var(--green)] px-6 py-3 font-semibold text-black transition hover:opacity-90"
                    >
                        Retry
                    </button>
                    <Link
                        to="/"
                        className="rounded-2xl border border-[var(--border)] px-6 py-3 font-semibold text-[var(--text-primary)] transition hover:border-[var(--green)]"
                    >
                        Go home
                    </Link>
                </div>
            </div>
        </main>
    );
}

export default NetworkError;
