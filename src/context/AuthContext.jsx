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
                if (mounted) {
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

        return () => {
            mounted = false;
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