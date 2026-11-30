import { Component } from "react";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error("Excellium ErrorBoundary caught:", error, info);
        // Optional: send to monitoring service here.
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] p-8 text-center">
                    <div className="max-w-md">
                        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
                            Something went wrong
                        </h1>
                        <p className="mt-3 text-[var(--text-secondary)]">
                            An unexpected error occurred. Please refresh the page.
                        </p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-6 rounded-2xl bg-[var(--green)] px-6 py-3 font-semibold text-black"
                        >
                            Reload
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;