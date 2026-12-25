function severityColor(severity) {
    switch (severity) {
        case "high":
            return "border-red-500/30 bg-red-500/10 text-red-400";
        case "medium":
            return "border-yellow-500/30 bg-yellow-500/10 text-yellow-400";
        default:
            return "border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-secondary)]";
    }
}

function ExecutablePlanCard({ plan }) {
    if (!plan || !Object.keys(plan).length) return null;

    const rows = [
        ["Instrument", plan.instrument],
        ["Timeframe", plan.timeframe],
        ["Entry", plan.entry],
        ["Exit", plan.exit],
        ["Stop Loss", plan.stopLoss],
        ["Take Profit", plan.takeProfit],
        ["Risk % / trade", plan.riskPercent != null ? `${plan.riskPercent}%` : null],
        ["Max Trades", plan.maxTrades],
        ["Filters", Array.isArray(plan.filters) ? plan.filters.join(", ") : plan.filters],
        ["Risk Notes", plan.riskNotes],
    ].filter(([, v]) => v != null && v !== "");

    return (
        <div className="rounded-3xl border border-[var(--green-tint-20)] bg-[var(--green-tint-soft)] p-5 sm:p-8">
            <h2 className="text-xl font-semibold text-[var(--green-ink)] sm:text-2xl">
                📋 Executable Plan
            </h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
                Tight risk control baked in. This plan drives code generation.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {rows.map(([label, value]) => (
                    <div key={label} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)] p-4">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            {label}
                        </div>
                        <div className="mt-1 text-sm leading-6 text-[var(--text-primary)]">
                            {value}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function DiscussionPanel({ discussion = [], issues = [], verdict = "proceed", possible = true, questions = [], recommendations = [], executablePlan = {} }) {
    if (!discussion.length && !issues.length && !questions.length && !recommendations.length) return null;

    return (
        <div className="space-y-6">
            {discussion.length > 0 && (
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/60 p-5 backdrop-blur-xl sm:p-8">
                    <h2 className="text-xl font-semibold text-[var(--green-ink)] sm:text-2xl">
                        🤖 AI Agent Discussion
                    </h2>
                    <p className="mt-2 text-sm text-[var(--text-muted)]">
                        Multiple specialized agents reviewed your strategy.
                    </p>

                    <div className="mt-6 space-y-4">
                        {discussion.map((d, i) => (
                            <div
                                key={i}
                                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)] p-4 sm:p-5"
                            >
                                <div className="mb-2 text-sm font-semibold text-[var(--green-ink)]">
                                    {d.agent}
                                </div>
                                <p className="leading-7 text-[var(--text-secondary)]">
                                    {d.message}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {!possible && (
                <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-5 sm:p-8">
                    <h2 className="text-xl font-semibold text-red-400 sm:text-2xl">
                        ⛔ Strategy Not Feasible
                    </h2>
                    <p className="mt-3 leading-7 text-red-300">
                        The agents determined this strategy cannot be profitable or executed as described.
                        Please revise your description or answer the questions below.
                    </p>
                </div>
            )}

            {issues.length > 0 && (
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/60 p-5 backdrop-blur-xl sm:p-8">
                    <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                        Issues & Warnings
                    </h2>

                    <div className="mt-6 space-y-3">
                        {issues.map((issue, i) => (
                            <div
                                key={i}
                                className={`rounded-2xl border p-4 ${severityColor(issue.severity)}`}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-semibold uppercase tracking-wider">
                                        {issue.severity || "info"}
                                    </span>
                                    {issue.agent && (
                                        <span className="text-xs opacity-70">
                                            {issue.agent}
                                        </span>
                                    )}
                                </div>
                                <p className="mt-2 leading-6">{issue.text}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <span
                            className={`rounded-full px-4 py-2 text-sm font-semibold ${
                                verdict === "proceed"
                                    ? "bg-[var(--green-tint)] text-[var(--green-ink)]"
                                    : verdict === "impossible"
                                    ? "bg-red-500/10 text-red-400"
                                    : "bg-yellow-500/10 text-yellow-400"
                            }`}
                        >
                            {verdict === "proceed"
                                ? "✓ Ready to proceed"
                                : verdict === "impossible"
                                ? "⛔ Not feasible"
                                : "⚠ Revisions suggested (you can override)"}
                        </span>
                    </div>
                </div>
            )}

            {questions.length > 0 && (
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/60 p-5 backdrop-blur-xl sm:p-8">
                    <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                        ❓ Questions for You
                    </h2>
                    <ul className="mt-4 space-y-2 text-[var(--text-secondary)]">
                        {questions.map((q, i) => (
                            <li key={i} className="leading-7">• {q}</li>
                        ))}
                    </ul>
                </div>
            )}

            {recommendations.length > 0 && (
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)]/60 p-5 backdrop-blur-xl sm:p-8">
                    <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                        💡 Recommendations
                    </h2>
                    <ul className="mt-4 space-y-2 text-[var(--text-secondary)]">
                        {recommendations.map((r, i) => (
                            <li key={i} className="leading-7">• {r}</li>
                        ))}
                    </ul>
                </div>
            )}

            <ExecutablePlanCard plan={executablePlan} />
        </div>
    );
}

export default DiscussionPanel;