const SITE_URL = "https://excellium-io-phase1.vercel.app";

export const routeSeo = {
    "/": {
        title: "Niveshak.ai — AI Trading Companion & Strategy Builder",
        description:
            "Tell Niveshak your trading idea in plain English. Backtest it on historical candles, generate Pine Script or MQL5 code, and monitor paper trading.",
        canonical: "/",
    },
    "/login": {
        title: "Sign In — Niveshak.ai",
        description: "Sign in to continue building strategies with Niveshak.",
        canonical: "/login",
    },
    "/signup": {
        title: "Create Account — Niveshak.ai",
        description:
            "Create your Niveshak account to build, review, backtest, and monitor AI-assisted trading strategies.",
        canonical: "/signup",
    },
    "/privacy": {
        title: "Privacy Policy — Niveshak.ai",
        description:
            "Read how Niveshak.ai handles account information, strategy workspace data, and support requests.",
        canonical: "/privacy",
    },
    "/terms": {
        title: "Terms of Service — Niveshak.ai",
        description:
            "Review the terms for using Niveshak.ai for AI-assisted strategy drafting, analysis, backtesting, and paper trading.",
        canonical: "/terms",
    },
    "/network-error": {
        title: "Connection Problem — Niveshak.ai",
        description:
            "Niveshak could not reach the server. Check your connection and retry.",
        canonical: "/network-error",
        noindex: true,
    },
    "/404": {
        title: "Page Not Found — Niveshak.ai",
        description: "The Niveshak.ai page you requested was not found.",
        canonical: "/404",
        noindex: true,
    },
};

export function canonicalUrl(path) {
    const clean = String(path || "/").replace(/\/+$/, "") || "/";
    return `${SITE_URL}${clean.startsWith("/") ? clean : `/${clean}`}`;
}

export function getRouteSeo(path) {
    const cleanPath = String(path || "/").replace(/\/+$/, "") || "/";
    const exact = routeSeo[cleanPath];
    if (exact) return exact;
    if (cleanPath.startsWith("/home")) {
        return {
            title: "Dashboard — Niveshak.ai",
            description: "Your Niveshak strategy dashboard and recent activity.",
            canonical: "/home",
            noindex: true,
        };
    }
    if (cleanPath.startsWith("/dashboard")) {
        return {
            title: "AI Core — Niveshak.ai",
            description: "Chat with Niveshak to build and test trading strategies.",
            canonical: "/dashboard",
            noindex: true,
        };
    }
    if (cleanPath.startsWith("/operations")) {
        return {
            title: "Operations — Niveshak.ai",
            description: "Monitor deployed paper-trading strategies and simulated trade logs.",
            canonical: "/operations",
            noindex: true,
        };
    }
    if (cleanPath.startsWith("/wallet")) {
        return {
            title: "Wallet — Niveshak.ai",
            description: "View your Niveshak demo account balance and simulated paper-trading activity.",
            canonical: "/wallet",
            noindex: true,
        };
    }
    if (cleanPath.startsWith("/profile")) {
        return {
            title: "Profile — Niveshak.ai",
            description: "Manage your Niveshak account profile.",
            canonical: "/profile",
            noindex: true,
        };
    }
    return {
        title: "Page Not Found — Niveshak.ai",
        description: "The Niveshak.ai page you requested was not found.",
        canonical: "/404",
        noindex: true,
    };
}
