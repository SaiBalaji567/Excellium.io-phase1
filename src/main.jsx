import React from "react";
import ReactDOM from "react-dom/client";
import { inject } from "@vercel/analytics";

import App from "./App";
import ErrorBoundary from "./components/common/ErrorBoundary";

import { AuthProvider } from "./context/AuthContext";
import { ConversationProvider } from "./context/ConversationContext";

import "./styles/globals.css";
import "./styles/theme.css";
import "./styles/animations.css";

if (import.meta.env.PROD) {
    inject({
        mode: "production",
        debug: false,
        beforeSend: (event) => {
            try {
                const url = new URL(event.url, window.location.origin);
                return { ...event, url: `${url.origin}${url.pathname}` };
            } catch {
                return { ...event, url: String(event.url).split(/[?#]/)[0] };
            }
        },
    });
}

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <ErrorBoundary>
            <AuthProvider>
                <ConversationProvider>
                    <App />
                </ConversationProvider>
            </AuthProvider>
        </ErrorBoundary>
    </React.StrictMode>
);