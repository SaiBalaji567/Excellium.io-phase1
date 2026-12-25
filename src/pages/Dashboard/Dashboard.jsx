import { useEffect, useMemo, useRef, useState } from "react";
import {
    ArrowUp,
    Menu,
    MessageSquarePlus,
    PanelLeftClose,
    PanelLeftOpen,
    Search,
    X,
} from "lucide-react";

import DashboardNavbar from "../../components/dashboard/DashboardNavbar";
import { useAuth } from "../../context/AuthContext";
import { useConversation } from "../../context/ConversationContext";
import {
    analyzePerformance,
    discussStrategy,
    respondToStrategy,
} from "../../services/aiService";
import { inferBacktestConfig, runBacktest, saveBacktestRun } from "../../services/backtestService";
import { deployPaperStrategy } from "../../services/paperService";
import { supabase } from "../../services/supabase";

const COMMANDS = ["/define", "/test", "/report", "/deploy"];

function parseCommand(input) {
    const trimmed = input.trim();
    const match = trimmed.match(/^\/(define|test|report|deploy)\b/i);
    if (!match) return { command: null, args: trimmed };
    const command = `/${match[1].toLowerCase()}`;
    const args = trimmed.slice(match[0].length).trim();
    return { command, args };
}

function formatTime(value) {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function Bubble({ role, children }) {
    const isUser = role === "user";
    return (
        <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
            <div
                className={`max-w-[92%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[80%] sm:px-5 ${
                    isUser
                        ? "bg-[var(--green)] text-black"
                        : "border border-[var(--border)] bg-[var(--bg-secondary)]/70 text-[var(--text-secondary)]"
                }`}
            >
                {children}
            </div>
        </div>
    );
}

function ResultBlock({ title, children }) {
    return (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/55 p-4 sm:p-5">
            <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
            <div className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">{children}</div>
        </div>
    );
}

function Dashboard() {
    const { user } = useAuth();
    const { messages, loadConversation, addMessage } = useConversation();

    const [strategies, setStrategies] = useState([]);
    const [strategiesLoading, setStrategiesLoading] = useState(true);
    const [activeStrategy, setActiveStrategy] = useState(null);
    const [search, setSearch] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileSidebar, setMobileSidebar] = useState(false);
    const [input, setInput] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [aiPlan, setAiPlan] = useState({});
    const [lastBacktest, setLastBacktest] = useState(null);
    const [lastReport, setLastReport] = useState("");
    const [visibleHistory, setVisibleHistory] = useState(12);
    const endRef = useRef(null);
    const historyRef = useRef(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages, busy]);

    async function loadStrategies(selectId = null, autoSelectRecent = false) {
        if (!user?.id) {
            setStrategies([]);
            setStrategiesLoading(false);
            return [];
        }
        setStrategiesLoading(true);
        const { data, error: loadError } = await supabase
            .from("strategies")
            .select("id,name,workflow_stage,created_at,updated_at")
            .eq("user_id", user.id)
            .order("updated_at", { ascending: false })
            .limit(50);
        setStrategiesLoading(false);
        if (loadError) {
            console.error("Failed to load strategies:", loadError);
            setError(loadError.message);
            setStrategies([]);
            return [];
        }
        const list = data || [];
        setStrategies(list);

        const targetId = selectId || (autoSelectRecent && !activeStrategy?.id ? list[0]?.id : null);
        if (targetId) {
            const found = list.find((s) => s.id === targetId) || null;
            if (found) {
                setActiveStrategy(found);
                await loadConversation(found.id);
            }
        }
        return list;
    }

    useEffect(() => {
        const t = setTimeout(() => loadStrategies(null, true), 0);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id]);

    const filteredStrategies = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return strategies;
        return strategies.filter((s) => (s.name || "untitled strategy").toLowerCase().includes(q));
    }, [strategies, search]);



    const shownStrategies = useMemo(
        () => filteredStrategies.slice(0, visibleHistory),
        [filteredStrategies, visibleHistory]
    );

    async function loadLatestBacktest(strategyId) {
        let query = supabase
            .from("backtest_runs")
            .select("metrics,symbol,timeframe,spec,report")
            .eq("strategy_id", strategyId);

        if (user?.id) query = query.eq("user_id", user.id);

        let { data, error: btError } = await query
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        // Fallback for databases that have not applied migration 003 yet.
        if (btError && user?.id) {
            const fallback = await supabase
                .from("backtest_runs")
                .select("metrics,symbol,timeframe,spec")
                .eq("strategy_id", strategyId)
                .eq("user_id", user.id)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();
            data = fallback.data;
            btError = fallback.error;
        }

        if (btError || !data) return null;
        return { ...data, metrics: data.metrics || {}, ok: true };
    }

    async function openStrategy(strategy) {
        setError("");
        setActiveStrategy(strategy);
        setAiPlan({});
        setLastReport("");
        await loadConversation(strategy.id);
        const last = await loadLatestBacktest(strategy.id).catch(() => null);
        setLastBacktest(last);
        setMobileSidebar(false);
    }

    async function startNewConversation() {
        setError("");
        setActiveStrategy(null);
        setAiPlan({});
        setLastBacktest(null);
        setLastReport("");
        await loadConversation(null);
        setMobileSidebar(false);
        setInput("/define ");
    }

    async function ensureStrategy(nameHint) {
        if (activeStrategy?.id) return activeStrategy;
        if (!user?.id) throw new Error("You must be signed in.");
        const name = (nameHint || "New Strategy").trim().slice(0, 80) || "New Strategy";
        const { data, error: insertError } = await supabase
            .from("strategies")
            .insert({ user_id: user.id, name, workflow_stage: "interpret" })
            .select()
            .single();
        if (insertError) throw insertError;
        const strategy = data;
        setActiveStrategy(strategy);
        setStrategies((prev) => [strategy, ...prev.filter((s) => s.id !== strategy.id)]);
        await loadConversation(strategy.id);
        return strategy;
    }

    async function persistAssistant(strategyId, text) {
        if (!text) return;
        await addMessage({ role: "assistant", type: "assistant", text }, strategyId);
    }

    async function handleDefine(args, strategy) {
        const description = args.trim();
        if (!description) {
            await persistAssistant(strategy.id, "Please describe the strategy you want to define. Example: /define Buy EURUSD when 20 EMA crosses above 50 EMA, stop loss 20 pips, take profit 40 pips, risk 1%.");
            return;
        }

        // Update name for clarity.
        const name = description.slice(0, 80);
        const updatedAt = new Date().toISOString();
        let strategyQuery = supabase
            .from("strategies")
            .update({ name, workflow_stage: "clarify", updated_at: updatedAt })
            .eq("id", strategy.id);
        if (user?.id) strategyQuery = strategyQuery.eq("user_id", user.id);
        await strategyQuery;
        setStrategies((prev) => prev.map((s) => (s.id === strategy.id ? { ...s, name, workflow_stage: "clarify", updated_at: updatedAt } : s)));
        setActiveStrategy((prev) => (prev?.id === strategy.id ? { ...prev, name, workflow_stage: "clarify" } : prev));

        const hasContext = messages.length > 0 || Object.keys(aiPlan || {}).length > 0;
        if (!hasContext) {
            const result = await discussStrategy(description);
            setAiPlan(result.executablePlan || {});
            const summary = [];
            if (result.possible === false) summary.push("This strategy is not feasible as described.");
            if (Array.isArray(result.issues) && result.issues.length) {
                summary.push("Issues / risks:");
                result.issues.slice(0, 5).forEach((i) => summary.push(`- [${i.severity || "info"}] ${i.text}`));
            }
            if (Array.isArray(result.questions) && result.questions.length) {
                summary.push("I need clarification on:");
                result.questions.slice(0, 5).forEach((q) => summary.push(`- ${q}`));
            }
            if (Array.isArray(result.recommendations) && result.recommendations.length) {
                summary.push("Recommendations:");
                result.recommendations.slice(0, 5).forEach((r) => summary.push(`- ${r}`));
            }
            summary.push("Reply with details, or use /test when the rules are clear.");
            await persistAssistant(strategy.id, summary.join("\n"));
            return;
        }

        const history = (messages || []).slice(-20).map((m) => ({
            role: m.role || (m.type === "user" ? "user" : "assistant"),
            text: m.text || "",
        }));
        history.push({ role: "user", text: description });
        const result = await respondToStrategy({
            description,
            message: description,
            stage: "clarify",
            history,
            currentPlan: aiPlan || {},
            backtestResult: lastBacktest,
        });
        setAiPlan(result.executablePlan || aiPlan || {});
        const text = (result.blocks || [])
            .map((b) => (b.type === "list" ? (b.items || []).map((i) => `- ${i}`).join("\n") : b.text || ""))
            .filter(Boolean)
            .join("\n\n");
        await persistAssistant(strategy.id, text || "I updated the strategy context. Tell me what to change, or run /test.");
    }

    async function handleTest(strategy) {
        const description = activeStrategy?.name || "Strategy";
        const config = inferBacktestConfig(aiPlan || {});
        await persistAssistant(strategy.id, `Running backtest (${config.symbol}, ${config.timeframe})...`);
        const result = await runBacktest({
            description,
            executablePlan: aiPlan || {},
            ...config,
            fresh: true,
        });
        setLastBacktest(result);

        let strategyQuery = supabase
            .from("strategies")
            .update({ workflow_stage: "report", updated_at: new Date().toISOString() })
            .eq("id", strategy.id);
        if (user?.id) strategyQuery = strategyQuery.eq("user_id", user.id);
        await strategyQuery;

        const report = await analyzePerformance(result);
        const reportText = report?.analysis || "";
        setLastReport(reportText);

        if (user?.id) {
            await saveBacktestRun({
                userId: user.id,
                strategyId: strategy.id,
                result,
                report: reportText,
            });
        }

        const m = result?.metrics || {};
        const summary = [
            result?.ok === false ? "Backtest failed." : "Backtest complete.",
            `Symbol/TF: ${result?.symbol || config.symbol} ${result?.timeframe || config.timeframe}`,
            `Net return: ${m.netReturnPercent ?? "—"}%`,
            `Win rate: ${m.winRate ?? "—"}%`,
            `Max drawdown: ${m.maxDrawdownPercent ?? "—"}%`,
            `Trades: ${m.totalTrades ?? "—"}`,
            reportText ? `\nReport:\n${reportText}` : "",
            result?.ok === false
                ? "Reason: the strategy/data could not produce a valid backtest. Adjust rules and run /test again."
                : "If results are weak, tell me what to change (risk, entry, exit, timeframe) and run /test again.",
        ].filter(Boolean).join("\n");
        await persistAssistant(strategy.id, summary);
    }

    async function handleReport(strategy) {
        if (!lastBacktest) {
            await persistAssistant(strategy.id, "No backtest result yet. Run /test first, then I can generate a detailed report.");
            return;
        }
        const report = await analyzePerformance(lastBacktest);
        const text = report?.analysis || "No report was generated. Please run /test again.";
        setLastReport(text);
        await persistAssistant(strategy.id, `Performance report:\n${text}`);
    }

    async function handleDeploy(strategy) {
        let query = supabase
            .from("backtest_runs")
            .select("spec,symbol,timeframe,created_at")
            .eq("strategy_id", strategy.id);

        if (user?.id) query = query.eq("user_id", user.id);

        const { data: run, error: runError } = await query
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (runError) {
            await persistAssistant(
                strategy.id,
                `Could not load the latest backtest: ${runError.message}`
            );
            return;
        }

        if (!run?.spec) {
            await persistAssistant(
                strategy.id,
                "No completed backtest found. Run /test first — paper trading deploys the exact rules from a finished backtest."
            );
            return;
        }

        const symbol = run.symbol || run.spec?.symbol;
        const timeframe = run.timeframe || run.spec?.timeframe;

        try {
            const result = await deployPaperStrategy({
                strategyId: strategy.id,
                spec: run.spec,
                symbol,
                timeframe,
                initialCapital:
                    Number(lastBacktest?.metrics?.initialCapital) || 10000,
                description: strategy.name,
            });

            let updateQuery = supabase
                .from("strategies")
                .update({
                    workflow_stage: "deployed",
                    updated_at: new Date().toISOString(),
                })
                .eq("id", strategy.id);
            if (user?.id) updateQuery = updateQuery.eq("user_id", user.id);
            await updateQuery;

            const account = result?.account || {};
            const firstCheck =
                result?.evaluation?.ok === false
                    ? `\n\nFirst market check failed: ${result.evaluation.error}`
                    : "";

            await persistAssistant(
                strategy.id,
                `Paper trading deployed on ${
                    account.symbol || symbol
                } ${account.timeframe || timeframe}.\n\nThe engine checks real market candles every 30 seconds and logs every simulated entry and exit in Operations. No real broker orders are sent.${firstCheck}`
            );
        } catch (deployError) {
            await persistAssistant(
                strategy.id,
                `Paper deployment failed: ${deployError.message}`
            );
        }
    }

    function looksLikeStrategy(text) {
        const value = (text || "").trim().toLowerCase();
        if (value.length < 18) return false;
        const hits = [
            "buy", "sell", "long", "short", "entry", "exit", "stop", "take profit",
            "tp", "sl", "rsi", "ema", "sma", "macd", "breakout", "cross", "price",
            "gold", "xau", "btc", "eur", "us30", "nas", "risk", "timeframe",
            "15m", "1h", "4h", "1d", "5m", "scalp", "swing", "when", "if",
        ];
        let score = 0;
        for (const hit of hits) {
            if (value.includes(hit)) score += 1;
        }
        return score >= 2;
    }

    function isSmallTalk(text) {
        const value = (text || "").trim().toLowerCase();
        if (!value) return false;
        const greetings = [
            "hi", "hii", "hey", "hello", "yo", "sup", "hola",
            "good morning", "good afternoon", "good evening",
            "thanks", "thank you", "ok", "okay", "cool", "nice",
            "great", "how are you", "what's up", "whats up",
        ];
        return greetings.some((g) => value === g || value.startsWith(`${g} `) || value.startsWith(`${g}!`) || value.startsWith(`${g}.`));
    }

    async function handleSend() {
        const raw = input;
        const trimmed = raw.trim();
        if (!trimmed || busy) return;
        setError("");
        setBusy(true);

        try {
            const { command, args } = parseCommand(trimmed);
            const strategy = await ensureStrategy(command === "/define" ? args : activeStrategy?.name || "New Strategy");

            await addMessage({ role: "user", type: "user", text: trimmed }, strategy.id);
            setInput("");

            const noContext = !lastBacktest && Object.keys(aiPlan || {}).length === 0 && messages.length === 0;
            const defineText = command === "/define" ? args : trimmed;
            const treatAsDefine = command === "/define" || (noContext && !command && looksLikeStrategy(trimmed) && !isSmallTalk(trimmed));

            if (treatAsDefine) {
                await handleDefine(defineText, strategy);
            } else if (command === "/test") {
                await handleDefine(args || activeStrategy?.name || "Strategy", strategy).catch(() => {});
                await handleTest(strategy);
            } else if (command === "/report") {
                await handleReport(strategy);
            } else if (command === "/deploy") {
                await handleDeploy(strategy);
            } else {
                // Normal conversational follow-up / small talk.
                const history = (messages || []).slice(-20).map((m) => ({
                    role: m.role || (m.type === "user" ? "user" : "assistant"),
                    text: m.text || "",
                }));
                history.push({ role: "user", text: trimmed });
                const stage = lastBacktest ? "report" : (Object.keys(aiPlan || {}).length > 0 ? "clarify" : "interpret");
                const result = await respondToStrategy({
                    description: activeStrategy?.name || "",
                    message: trimmed,
                    stage,
                    history,
                    currentPlan: aiPlan || {},
                    backtestResult: lastBacktest,
                });
                if (result.executablePlan && Object.keys(result.executablePlan).length > 0) {
                    setAiPlan(result.executablePlan);
                }
                const text = (result.blocks || [])
                    .map((b) => (b.type === "list" ? (b.items || []).map((i) => `- ${i}`).join("\n") : b.text || ""))
                    .filter(Boolean)
                    .join("\n\n");
                const fallback = isSmallTalk(trimmed)
                    ? "Hey! I'm here. Tell me what you want to trade or build — for example, \"Buy gold when RSI is oversold on 1H with 1% risk\". Or use /define, /test, /report, /deploy."
                    : "Got it. Tell me more about the strategy you want to build, or use /test when the rules are clear.";
                await persistAssistant(strategy.id, text || fallback);
            }

            await loadStrategies(strategy.id);
        } catch (e) {
            console.error(e);
            setError(e?.message || "Something went wrong.");
        } finally {
            setBusy(false);
        }
    }

    function onComposerKeyDown(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }

    const sidebar = (
        <div className="flex h-full min-h-0 flex-col">
            <div className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4">
                <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">Conversations</p>
                    <p className="text-xs text-[var(--text-muted)]">Recent history</p>
                </div>
                <button
                    type="button"
                    onClick={startNewConversation}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)]/50 px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--green-tint-30)]"
                >
                    <MessageSquarePlus size={14} />
                    New
                </button>
            </div>

            <div className="px-3 pb-3 sm:px-4">
                <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)]/40 px-3 py-2">
                    <Search size={14} className="text-[var(--text-muted)]" />
                    <input
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setVisibleHistory(12);
                        }}
                        placeholder="Search"
                        className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                    />
                </div>
            </div>

            <div
                ref={historyRef}
                onScroll={(e) => {
                    const el = e.currentTarget;
                    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40 && visibleHistory < filteredStrategies.length) {
                        setVisibleHistory((v) => Math.min(v + 10, filteredStrategies.length));
                    }
                }}
                className="min-h-0 flex-1 overflow-y-auto px-2 pb-3"
            >
                {strategiesLoading ? (
                    <p className="px-3 py-4 text-sm text-[var(--text-secondary)]">Loading...</p>
                ) : shownStrategies.length === 0 ? (
                    <p className="px-3 py-4 text-sm text-[var(--text-secondary)]">No conversations found.</p>
                ) : (
                    <>
                        {shownStrategies.map((s) => {
                            const active = activeStrategy?.id === s.id;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => openStrategy(s)}
                                    className={`mb-1 w-full rounded-xl px-3 py-2.5 text-left transition ${
                                        active
                                            ? "bg-[var(--green-tint)] text-[var(--text-primary)]"
                                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-primary)]/50 hover:text-[var(--text-primary)]"
                                    }`}
                                >
                                    <p className="truncate text-sm font-medium">{s.name || "Untitled strategy"}</p>
                                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">{formatTime(s.updated_at || s.created_at)}</p>
                                </button>
                            );
                        })}
                        {visibleHistory < filteredStrategies.length && (
                            <p className="px-3 py-2 text-[11px] text-[var(--text-muted)]">Scroll to show more...</p>
                        )}
                    </>
                )}
            </div>
        </div>
    );

    return (
        <main className="min-h-screen bg-[var(--bg-primary)]">
            <DashboardNavbar ctaLabel="" ctaTo="" />

            <div className="mx-auto h-[calc(100dvh-80px)] max-w-[1600px] px-3 py-3 sm:px-4 lg:px-6">
                <div className="flex h-full min-h-0 flex-col">
                <div className="flex items-center gap-2 pb-3 lg:hidden">
                    <button
                        type="button"
                        onClick={() => setMobileSidebar(true)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    >
                        <Menu size={16} /> Conversations
                    </button>
                    <button
                        type="button"
                        onClick={startNewConversation}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--green)] px-3 py-2 text-sm font-semibold text-black"
                    >
                        <MessageSquarePlus size={16} /> New
                    </button>
                </div>

                <div className={`grid min-h-0 flex-1 gap-4 ${sidebarOpen ? "lg:grid-cols-[280px_minmax(0,1fr)]" : "lg:grid-cols-1"}`}>
                    <aside className={`${sidebarOpen ? "hidden lg:block" : "hidden"} min-h-0 rounded-2xl border border-[var(--border)]/70 bg-[var(--bg-secondary)]/20`}>
                        {sidebar}
                    </aside>

                    <section className="flex min-h-0 min-w-0 flex-col rounded-2xl border border-[var(--border)]/70 bg-[var(--bg-secondary)]/20">
                        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3 sm:px-5">
                            <div className="flex min-w-0 items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setSidebarOpen((v) => !v)}
                                    className="hidden rounded-lg border border-[var(--border)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:inline-flex"
                                    aria-label={sidebarOpen ? "Collapse sidebar" : "Open sidebar"}
                                >
                                    {sidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
                                </button>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                        {activeStrategy?.name || "New conversation"}
                                    </p>
                                    <p className="text-xs text-[var(--text-muted)]">
                                        Use /define, /test, /report, /deploy inside this chat
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
                            <div className="mx-auto flex max-w-4xl flex-col gap-5">
                                {!activeStrategy && messages.length === 0 ? (
                                    <div className="py-8 sm:py-14">
                                        <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[var(--green-ink)]">Excellium AI Core</p>
                                        <h1 className="mt-4 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">Build your strategy in one chat.</h1>
                                        <p className="mt-4 max-w-2xl leading-7 text-[var(--text-secondary)]">
                                            Describe your idea, then test and improve it here.
                                        </p>
                                    </div>
                                ) : null}

                                {messages.map((m) => {
                                    const isUser = m.role === "user" || m.type === "user";
                                    const items = Array.isArray(m.items) ? m.items : null;
                                    const content = items && items.length ? items.map((i) => `• ${i}`).join("\n") : (m.text || "");
                                    if (!content) return null;
                                    return (
                                        <Bubble key={m.id || `${m.role}-${m.created_at}-${content.slice(0, 20)}`} role={isUser ? "user" : "assistant"}>
                                            {content}
                                        </Bubble>
                                    );
                                })}

                                {busy && (
                                    <div className="flex justify-start">
                                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/70 px-4 py-3 text-sm text-[var(--text-muted)]">
                                            Working...
                                        </div>
                                    </div>
                                )}

                                {lastBacktest?.metrics && (
                                    <ResultBlock title="Latest backtest snapshot">
                                        <div className="grid gap-2 sm:grid-cols-2">
                                            <p>Net return: <span className="text-[var(--text-primary)]">{lastBacktest.metrics.netReturnPercent ?? "—"}%</span></p>
                                            <p>Win rate: <span className="text-[var(--text-primary)]">{lastBacktest.metrics.winRate ?? "—"}%</span></p>
                                            <p>Max drawdown: <span className="text-[var(--text-primary)]">{lastBacktest.metrics.maxDrawdownPercent ?? "—"}%</span></p>
                                            <p>Trades: <span className="text-[var(--text-primary)]">{lastBacktest.metrics.totalTrades ?? "—"}</span></p>
                                        </div>
                                    </ResultBlock>
                                )}

                                {lastReport ? (
                                    <ResultBlock title="Latest report note">
                                        <p className="whitespace-pre-wrap">{lastReport.slice(0, 1200)}{lastReport.length > 1200 ? "…" : ""}</p>
                                    </ResultBlock>
                                ) : null}

                                <div ref={endRef} />
                            </div>
                        </div>

                        <div className="sticky bottom-0 z-10 px-3 pb-3 pt-2 sm:px-5 sm:pb-4">
                            <div className="mx-auto max-w-4xl">
                                {error && <p className="mb-3 text-sm text-red-400">{error}</p>}
                                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-primary)]/90 p-2 shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-3">
                                    <textarea
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={onComposerKeyDown}
                                        rows={2}
                                        placeholder="Describe your strategy, or use /define, /test, /report, /deploy..."
                                        className="max-h-40 min-h-[56px] w-full resize-y bg-transparent px-2 py-2 text-sm leading-7 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                                    />
                                    <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-1">
                                        <div className="flex flex-wrap gap-2 text-[11px] text-[var(--text-muted)]">
                                            {COMMANDS.map((cmd) => (
                                                <button
                                                    key={cmd}
                                                    type="button"
                                                    onClick={() => setInput((v) => (v.startsWith(cmd) ? v : `${cmd} ${v.replace(/^\/\w+\s*/, "")}`.trim() + " "))}
                                                    className="rounded-md border border-[var(--border)] px-2 py-1 font-mono hover:border-[var(--green-tint-30)] hover:text-[var(--text-primary)]"
                                                >
                                                    {cmd}
                                                </button>
                                            ))}
                                            <span className="self-center hidden sm:inline">Enter to send • Shift+Enter for new line</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleSend}
                                            disabled={busy || !input.trim()}
                                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--green)] text-black disabled:cursor-not-allowed disabled:opacity-50"
                                            aria-label="Send message"
                                        >
                                            <ArrowUp size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
                </div>
            </div>

            {mobileSidebar && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button className="absolute inset-0 bg-black/50" aria-label="Close sidebar" onClick={() => setMobileSidebar(false)} />
                    <div className="absolute inset-y-0 left-0 w-[min(86vw,340px)] border-r border-[var(--border)] bg-[var(--bg-secondary)] shadow-2xl">
                        <div className="flex items-center justify-end p-2">
                            <button type="button" onClick={() => setMobileSidebar(false)} className="rounded-lg p-2 text-[var(--text-secondary)]">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="h-[calc(100%-48px)]">{sidebar}</div>
                    </div>
                </div>
            )}
        </main>
    );
}

export default Dashboard;
