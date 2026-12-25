import { Link } from "react-router-dom";

function NotFound() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-6 py-16">
            <div className="w-full max-w-lg text-center">
                <p className="font-mono text-sm font-semibold uppercase tracking-[0.3em] text-[var(--green-ink)]">
                    404
                </p>
                <h1 className="mt-4 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                    Page not found
                </h1>
                <p className="mt-4 leading-7 text-[var(--text-secondary)]">
                    The page you’re looking for doesn’t exist or was moved.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <Link
                        to="/"
                        className="rounded-2xl bg-[var(--green)] px-6 py-3 font-semibold text-black transition hover:opacity-90"
                    >
                        Go home
                    </Link>
                    <Link
                        to="/login"
                        className="rounded-2xl border border-[var(--border)] px-6 py-3 font-semibold text-[var(--text-primary)] transition hover:border-[var(--green)]"
                    >
                        Sign in
                    </Link>
                </div>
            </div>
        </main>
    );
}

export default NotFound;
