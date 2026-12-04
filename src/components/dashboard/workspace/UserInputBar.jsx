import { useState } from "react";
import { ArrowUp } from "lucide-react";

import { useConversation } from "../../../context/ConversationContext";
import { respondToStrategy } from "../../../services/aiService";

function UserInputBar({
    workflowStage,
    setWorkflowStage,
    strategyId,
    strategyDescription,
    aiResult,
    setAiResult,
    lastBacktestResult,
}) {
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const { addMessage, messages = [] } = useConversation();


    async function handleSend() {
        if (
            !input.trim() ||
            loading ||
            !strategyId
        ) {
            console.log("Message not sent:", {
                hasInput: Boolean(input.trim()),
                loading,
                strategyId,
            });

            return;
        }

        const userInput = input.trim();
        setInput("");
        setLoading(true);

        await addMessage(
            {
                role: "user",
                type: "user",
                text: userInput,
            },
            strategyId
        );

        // Stage-aware AI loop: interpret/clarify/report all respond in context.
        if (["interpret", "clarify", "report"].includes(workflowStage)) {
            try {
                const history = (messages || []).slice(-20).map((m) => ({
                    role: m.role || (m.type === "user" ? "user" : "assistant"),
                    text: m.text || "",
                    items: m.items || undefined,
                }));
                history.push({ role: "user", text: userInput });

                const result = await respondToStrategy({
                    description: strategyDescription || "",
                    message: userInput,
                    stage: workflowStage,
                    history,
                    currentPlan: aiResult?.executablePlan || {},
                    backtestResult: lastBacktestResult || null,
                });

                if (typeof setAiResult === "function") {
                    setAiResult((prev) => ({
                        ...(prev || {}),
                        discussion: result.discussion,
                        issues: result.issues,
                        verdict: result.verdict,
                        possible: result.possible,
                        questions: result.questions,
                        recommendations: result.recommendations,
                        executablePlan: result.executablePlan,
                    }));
                }

                for (const block of result.blocks || []) {
                    await addMessage(
                        {
                            role: "assistant",
                            type: block.type || "assistant",
                            text: block.text || "",
                            items: block.items,
                        },
                        strategyId
                    );
                }

                const nextStage = result.nextStage;
                if (nextStage && ["interpret", "clarify", "backtest", "report", "code"].includes(nextStage)) {
                    setWorkflowStage(nextStage);
                }
            } catch (e) {
                console.error("AI respond failed:", e);
                await addMessage(
                    {
                        role: "assistant",
                        type: "assistant",
                        text: "Sorry, I couldn't process that. Please try again.",
                    },
                    strategyId
                );
            } finally {
                setLoading(false);
            }
            return;
        }

        setLoading(false);
    }

    return (
        <div className="mt-6">
            <div
                className="
                    flex
                    items-end
                    gap-3
                    rounded-3xl
                    border
                    border-[var(--border)]
                    bg-[var(--bg-secondary)]/60
                    backdrop-blur-xl
                    p-3
                    sm:gap-4
                    sm:p-4
                "
            >
                <textarea
                    rows={2}
                    value={input}
                    disabled={loading}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                        loading
                            ? "Excellium is analyzing..."
                            : workflowStage === "interpret"
                                ? "Review or suggest corrections..."
                                : workflowStage === "clarify"
                                    ? "Answer the clarification question..."
                                    : workflowStage === "report"
                                        ? "Are you satisfied with the results?"
                                        : workflowStage === "code"
                                            ? "Code generation is ready..."
                                            : "Enter your response..."
                    }
                    className="
                        min-w-0
                        flex-1
                        resize-none
                        bg-transparent
                        text-sm
                        outline-none
                        text-[var(--text-primary)]
                        placeholder:text-[var(--text-muted)]
                        disabled:opacity-60
                        sm:text-base
                    "
                />

                <button
                    onClick={handleSend}
                    disabled={
                        !input.trim() ||
                        loading ||
                        workflowStage === "code" ||
                        !strategyId
                    }
                    className="
                        flex
                        h-11
                        w-11
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        bg-[var(--green)]
                        text-black
                        transition-all
                        duration-300
                        hover:scale-105
                        disabled:cursor-not-allowed
                        disabled:opacity-40
                        sm:h-12
                        sm:w-12
                    "
                >
                    <ArrowUp
                        size={20}
                        className={loading ? "animate-spin" : ""}
                    />
                </button>
            </div>
        </div>
    );
}

export default UserInputBar;