import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthCard from "../../components/auth/AuthCard";
import AuthInput from "../../components/auth/AuthInput";
import GoogleButton from "../../components/auth/GoogleButton";
import Button from "../../components/common/Button/Button";

import { useAuth } from "../../context/AuthContext";

function Login() {
    const navigate = useNavigate();
    const { user, loading: authLoading, signIn, signInWithGoogle, signOut } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [error, setError] = useState("");

    function handleChange(e) {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));

        if (error) {
            setError("");
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (loading || googleLoading) return;

        setLoading(true);
        setError("");

        const { error } = await signIn(
            formData.email.trim(),
            formData.password
        );

        setLoading(false);

        if (error) {
            setError(error.message);
            return;
        }

        navigate("/home", {
            replace: true,
        });
    }

    async function handleGoogleSignIn() {
        if (loading || googleLoading) return;

        setGoogleLoading(true);
        setError("");

        const { error } = await signInWithGoogle();

        if (error) {
            setGoogleLoading(false);
            setError(error.message);
        }
    }

    if (!authLoading && user) {
        return (
            <AuthCard
                title="You're signed in"
                subtitle={`Signed in as ${user.email || "your account"}.`}
            >
                <div className="space-y-4">
                    <Button
                        size="lg"
                        className="w-full"
                        onClick={() => navigate("/home", { replace: true })}
                    >
                        Continue to Home
                    </Button>
                    <button
                        type="button"
                        onClick={async () => {
                            await signOut();
                        }}
                        className="w-full rounded-2xl border border-[var(--border)] px-6 py-3 font-semibold text-[var(--text-primary)] transition hover:border-[var(--green)]"
                    >
                        Sign out
                    </button>
                </div>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title="Welcome back"
            subtitle="Sign in to your Excellium account."
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >

                <AuthInput
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                />

                <AuthInput
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                />

                {error && (
                    <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4">
                        <p className="text-sm leading-6 text-red-400">
                            {error}
                        </p>
                    </div>
                )}

                <div className="flex justify-end">
                    <Link
                        to="/forgot-password"
                        className="text-sm text-[var(--green-ink)] hover:underline"
                    >
                        Forgot Password?
                    </Link>
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={loading}
                >
                    {loading
                        ? "Signing In..."
                        : "Sign In"}
                </Button>

                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-[var(--border)]" />

                    <span className="text-sm text-[var(--text-muted)]">
                        OR
                    </span>

                    <div className="h-px flex-1 bg-[var(--border)]" />
                </div>

                <GoogleButton
                    onClick={handleGoogleSignIn}
                    disabled={loading || googleLoading}
                >
                    {googleLoading ? "Opening Google..." : "Continue with Google"}
                </GoogleButton>

                <p className="text-center text-sm text-[var(--text-secondary)]">
                    Don't have an account?{" "}

                    <Link
                        to="/signup"
                        className="font-semibold text-[var(--green-ink)] hover:underline"
                    >
                        Create Account
                    </Link>
                </p>

            </form>
        </AuthCard>
    );
}

export default Login;