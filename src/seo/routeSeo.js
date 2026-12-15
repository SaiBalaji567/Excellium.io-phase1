const SITE_URL = "https://excellium-io-phase1.vercel.app";

export const routeSeo = {
    "/": {
        title: "Excellium — AI Trading Strategy Workspace",
        description:
            "Describe a trading strategy in plain English, review the structured logic, backtest it with historical market data, and deploy paper trading in one workspace.",
        canonical: "/",
    },
    "/login": {
        title: "Sign In — Excellium",
        description: "Sign in to your Excellium trading strategy workspace.",
        canonical: "/login",
    },
    "/signup": {
        title: "Create Account — Excellium",
        description:
            "Create an Excellium account to build, review, backtest, and monitor AI-assisted trading strategies.",
        canonical: "/signup",
    },
    "/privacy": {
        title: "Privacy Policy — Excellium",
        description:
            "Read how Excellium handles account information, strategy workspace data, and support requests.",
        canonical: "/privacy",
    },
    "/terms": {
        title: "Terms of Service — Excellium",
        description:
            "Review the terms for using Excellium's AI-assisted strategy drafting, analysis, backtesting, and paper trading tools.",
        canonical: "/terms",
    },
    "/network-error": {
        title: "Connection Problem — Excellium",
        description:
            "Excellium could not reach the server. Check your connection and retry.",
        canonical: "/network-error",
        noindex: true,
    },
    "/404": {
        title: "Page Not Found — Excellium",
        description: "The Excellium page you requested was not found.",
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
            title: "Dashboard — Excellium",
            description: "Your Excellium strategy dashboard and recent activity.",
            canonical: "/home",
            noindex: true,
        };
    }
    if (cleanPath.startsWith("/dashboard")) {
        return {
            title: "AI Core — Excellium",
            description: "Build and test trading strategies in the Excellium AI Core chat workspace.",
            canonical: "/dashboard",
            noindex: true,
        };
    }
    if (cleanPath.startsWith("/operations")) {
        return {
            title: "Operations — Excellium",
            description: "Monitor deployed paper-trading strategies and simulated trade logs.",
            canonical: "/operations",
            noindex: true,
        };
    }
    if (cleanPath.startsWith("/wallet")) {
        return {
            title: "Wallet — Excellium",
            description: "View your Excellium demo account balance and simulated paper-trading activity.",
            canonical: "/wallet",
            noindex: true,
        };
    }
    if (cleanPath.startsWith("/profile")) {
        return {
            title: "Profile — Excellium",
            description: "Manage your Excellium account profile.",
            canonical: "/profile",
            noindex: true,
        };
    }
    return {
        title: "Page Not Found — Excellium",
        description: "The Excellium page you requested was not found.",
        canonical: "/404",
        noindex: true,
    };
}
