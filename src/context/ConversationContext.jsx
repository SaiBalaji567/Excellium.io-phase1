/* eslint-disable react-refresh/only-export-components */
import {
    createContext,
    useContext,
    useState,
} from "react";

import { supabase } from "../services/supabase";
import { useAuth } from "./AuthContext";

const ConversationContext = createContext();

export function ConversationProvider({ children }) {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [strategyId, setStrategyId] = useState(null);
    const [loading, setLoading] = useState(false);

    async function loadConversation(nextStrategyId) {
        if (!nextStrategyId) {
            setMessages([]);
            setStrategyId(null);
            return;
        }

        setLoading(true);
        setStrategyId(nextStrategyId);

        try {
            let query = supabase
                .from("strategy_messages")
                .select("*")
                .eq("strategy_id", nextStrategyId);

            if (user?.id) {
                query = query.eq("user_id", user.id);
            }

            let { data, error } = await query.order("created_at", { ascending: true });

            // Fallback for databases that have not applied migration 003 yet.
            if (error && user?.id) {
                const fallback = await supabase
                    .from("strategy_messages")
                    .select("*")
                    .eq("strategy_id", nextStrategyId)
                    .order("created_at", { ascending: true });
                data = fallback.data;
                error = fallback.error;
            }

            if (error) {
                throw error;
            }

            setMessages(data || []);
        } catch (error) {
            console.error(
                "Failed to load conversation:",
                error
            );

            setMessages([]);
        } finally {
            setLoading(false);
        }
    }

    async function addMessage(message, targetStrategyId) {
        const activeStrategyId =
            targetStrategyId || strategyId;

        if (!activeStrategyId) {
            console.error("No active strategy ID found.");
            return null;
        }

        const optimisticId = crypto.randomUUID();

        // List blocks carry their content in `items`; persist it as newline text
        // so it survives reloads on the existing strategy_messages schema.
        const persistedText =
            message.text ??
            (Array.isArray(message.items) ? message.items.join("\n") : "");

        const optimisticMessage = {
            ...message,
            id: optimisticId,
            strategy_id: activeStrategyId,
            created_at: new Date().toISOString(),
        };

        setMessages((prev) => [
            ...prev,
            optimisticMessage,
        ]);

        const basePayload = {
            strategy_id: activeStrategyId,
            role: message.role,
            type: message.type,
            text: persistedText,
        };

        let { data, error } = await supabase
            .from("strategy_messages")
            .insert({
                ...basePayload,
                ...(user?.id ? { user_id: user.id } : {}),
            })
            .select()
            .single();

        // Fallback for databases that have not applied migration 003 yet.
        if (error && user?.id) {
            const fallback = await supabase
                .from("strategy_messages")
                .insert(basePayload)
                .select()
                .single();
            data = fallback.data;
            error = fallback.error;
        }

        if (error) {
            console.error(
                "Failed to save message:",
                error
            );

            setMessages((prev) =>
                prev.filter(
                    (item) => item.id !== optimisticId
                )
            );

            return null;
        }

        setMessages((prev) =>
            prev.map((item) =>
                item.id === optimisticId
                    ? {
                          ...optimisticMessage,
                          ...data,
                          // The DB row has no items column; keep the rich block.
                          items: data.items ?? message.items,
                      }
                    : item
            )
        );

        return data;
    }

    return (
        <ConversationContext.Provider
            value={{
                messages,
                strategyId,
                loading,
                loadConversation,
                addMessage,
            }}
        >
            {children}
        </ConversationContext.Provider>
    );
}

export function useConversation() {
    return useContext(ConversationContext);
}