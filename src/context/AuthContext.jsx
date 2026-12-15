/* eslint-disable react-refresh/only-export-components */
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import { supabase } from "../services/supabase";
import { useSessionTimeout } from "../hooks/useSessionTimeout";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        async function initializeAuth() {
            const hasAuthCallback =
                typeof window !== "undefined" &&
                (new URLSearchParams(window.location.search).has("code") ||
                    new URLSearchParams(window.location.search).has("error") ||
                    window.location.hash.includes("access_token") ||
                    window.location.hash.includes("refresh_token"));

            try {
                const {
                    data: { session },
                    error,
                } = await supabase.auth.getSession();

                if (error) {
                    throw error;
                }

                if (!mounted) return;

                setSession(session);
                setUser(session?.user ?? null);
            } catch (error) {
                console.error(
                    "Failed to initialize authentication:",
                    error.message
                );

                if (!mounted) return;

                setSession(null);
                setUser(null);
            } finally {
                // OAuth/PKCE callbacks resolve via onAuthStateChange; don't
                // drop loading early or ProtectedRoute will bounce to /login.
                if (mounted && !hasAuthCallback) {
                    setLoading(false);
                }
            }
        }

        initializeAuth();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                if (!mounted) return;

                setSession(session);
                setUser(session?.user ?? null);
                setLoading(false);
            }
        );

        // Safety net: never hang on a broken callback.
        const timeout = setTimeout(() => {
            if (mounted) setLoading(false);
        }, 5000);

        return () => {
            mounted = false;
            clearTimeout(timeout);
            subscription.unsubscribe();
        };
    }, []);

    useSessionTimeout(Boolean(user), async () => {
        await supabase.auth.signOut();
        setUser(null);
        setSession(null);
    });

    async function signUp(email, password) {
        return supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${window.location.origin}/login`,
            },
        });
    }

    async function signIn(email, password) {
        return supabase.auth.signInWithPassword({
            email,
            password,
        });
    }

    async function signInWithGoogle() {
        return supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}/home`,
                queryParams: {
                    prompt: "select_account",
                },
            },
        });
    }

    async function signOut() {
        return supabase.auth.signOut();
    }

    const value = {
        user,
        session,
        loading,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside an AuthProvider"
        );
    }

    return context;
}