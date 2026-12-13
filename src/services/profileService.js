import { supabase } from "./supabase";

const DEFAULT_ACCOUNT_TYPE = "demo";
const DEFAULT_BALANCE = 10000;

function normalizeProfile(row) {
    if (!row) return null;

    const accountType = row.account_type === "live" ? "live" : DEFAULT_ACCOUNT_TYPE;
    const parsedBalance = Number(row.balance);

    return {
        name: row.name || "",
        accountType,
        balance: Number.isFinite(parsedBalance)
            ? parsedBalance
            : accountType === "live"
                ? 0
                : DEFAULT_BALANCE,
    };
}

export function profileFromMetadata(user) {
    const metadata = user?.user_metadata || {};
    const accountType = metadata.accountType === "live" ? "live" : DEFAULT_ACCOUNT_TYPE;
    const parsedBalance = Number(metadata.balance);

    return {
        name: metadata.name || user?.email?.split("@")[0] || "Trader",
        accountType,
        balance: Number.isFinite(parsedBalance)
            ? parsedBalance
            : accountType === "live"
                ? 0
                : DEFAULT_BALANCE,
    };
}

export async function getProfile(userId) {
    if (!userId) return null;

    const { data, error } = await supabase
        .from("profiles")
        .select("name,account_type,balance")
        .eq("id", userId)
        .maybeSingle();

    if (error) {
        // Profile table is created by migration 003. Fall back to auth metadata
        // until it is applied so the app does not break on deployment.
        console.warn("Could not load profile:", error.message);
        return null;
    }

    return normalizeProfile(data);
}

export async function saveProfile(userId, profile) {
    if (!userId) throw new Error("You must be signed in.");

    const nextBalance = Number(profile.balance);
    const payload = {
        id: userId,
        name: (profile.name || "").trim(),
        account_type: profile.accountType === "live" ? "live" : "demo",
        balance: Number.isFinite(nextBalance) ? nextBalance : 0,
        updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
        .from("profiles")
        .upsert(payload)
        .select("name,account_type,balance")
        .single();

    if (error) throw error;

    // Keep auth metadata in sync for any legacy code paths.
    await supabase.auth.updateUser({
        data: {
            name: payload.name,
            accountType: payload.account_type,
            balance: payload.balance,
        },
    });

    return normalizeProfile(data);
}

export default {
    getProfile,
    profileFromMetadata,
    saveProfile,
};
