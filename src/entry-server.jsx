import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";

import { AnimatedRoutes } from "./AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { ConversationProvider } from "./context/ConversationContext";

export function render(url) {
    return renderToString(
        <React.StrictMode>
            <StaticRouter location={url}>
                <AuthProvider>
                    <ConversationProvider>
                        <AnimatedRoutes />
                    </ConversationProvider>
                </AuthProvider>
            </StaticRouter>
        </React.StrictMode>
    );
}
