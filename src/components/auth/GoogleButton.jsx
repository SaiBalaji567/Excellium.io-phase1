function GoogleIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
        >
            <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.91 3.28-4.73 3.28-8.09Z"
            />
            <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.87 0-5.3-1.94-6.17-4.54H2.16v2.84A11 11 0 0 0 12 23Z"
            />
            <path
                fill="#FBBC05"
                d="M5.83 14.1A6.6 6.6 0 0 1 5.48 12c0-2.29 1.23-4.31 3.07-5.42V3.74H2.16A11 11 0 0 0 1 12c0 1.77.42 3.45 1.16 4.94l3.67-2.84Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.75c1.62 0 3.07.56 4.22 1.64l3.17-3.17C17.45 1.45 14.97.5 12 .5A11 11 0 0 0 2.16 6.58l3.39 2.84C6.7 6.82 9.13 4.75 12 4.75Z"
            />
        </svg>
    );
}

function GoogleButton({ children, disabled = false, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] py-4 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--green)] disabled:cursor-not-allowed disabled:opacity-60"
        >
            <GoogleIcon />
            {children}
        </button>
    );
}

export default GoogleButton;
