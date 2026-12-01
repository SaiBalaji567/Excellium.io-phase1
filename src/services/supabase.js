import { createClient } from "@supabase/supabase-js";

const rawUrl =
    import.meta.env.EXCELLIUM_SUPABASE_URL ||
    import.meta.env.VITE_SUPABASE_URL;
const supabaseUrl = rawUrl
    ? rawUrl.replace(/\/+$/, "").replace(/\/rest\/v1.*$/, "")
    : undefined;
const supabaseAnonKey =
    import.meta.env.EXCELLIUM_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
        "Missing Supabase environment variables. Check your .env file."
    );
}

export const supabase = createClient(
    supabaseUrl,
    supabaseAnonKey,
    {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
        },
    }
);