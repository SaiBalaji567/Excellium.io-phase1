import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthCard from "../../components/auth/AuthCard";
import AuthInput from "../../components/auth/AuthInput";
import GoogleButton from "../../components/auth/GoogleButton";
import Button from "../../components/common/Button/Button";

import { useAuth } from "../../context/AuthContext";
import { validatePassword } from "../../utils/password";

function SignUp() {
    const { user, loading: authLoading, signUp, signInWithGoogle, signOut } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function handleChange(e) {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        const { valid, failures } = validatePassword(formData.password);
        if (!valid) {
            setError(`Password requirements not met: ${failures.join(", ")}.`);
            return;
        }

        setLoading(true);

        const { data, error } = await signUp(
            formData.email.trim(),
            formData.password
        );

        setLoading(false);

        if (error) {
            setError(error.message);
            return;
        }

        if (data.user && !data.session) {
            setSuccess(
                "Account created successfully. Check your email and confirm your account before signing in."
            );
            return;
        }

        navigate("/home", { replace: true });
    }

    async function handleGoogleSignIn() {
        if (loading || googleLoading) return;

        setGoogleLoading(true);
        setError("");
        setSuccess("");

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
            title="Create your account"
            subtitle="Start building strategies with AI."
        >
            <form onSubmit={handleSubmit} className="space-y-6">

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
                    autoComplete="new-password"
                    required
                />

                <AuthInput
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                />

                {error && (
                    <p className="text-sm text-red-400">
                        {error}
                    </p>
                )}

                {success && (
                    <div className="rounded-xl border border-[var(--green-tint-20)] bg-[var(--green-tint)] p-4">
                        <p className="text-sm leading-6 text-[var(--green-ink)]">
                            {success}
                        </p>
                    </div>
                )}

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={loading || Boolean(success)}
                >
                    {loading
                        ? "Creating Account..."
                        : success
                        ? "Check Your Email"
                        : "Create Account"}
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
                    disabled={loading || googleLoading || Boolean(success)}
                >
                    {googleLoading ? "Opening Google..." : "Continue with Google"}
                </GoogleButton>

                <p className="text-center text-sm text-[var(--text-secondary)]">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-[var(--green-ink)] hover:underline"
                    >
                        Sign In
                    </Link>
                </p>

            </form>
        </AuthCard>
    );
}

export default SignUp;