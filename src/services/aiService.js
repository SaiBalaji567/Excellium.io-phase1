import { aiApi } from "./api";

export function isAIConfigured() {
    return true;
}

// Ensure every block is renderable: list blocks must carry an items array,
// and every block needs a type. Text-only list blocks are split into lines.
function normalizeBlocks(blocks) {
    if (!Array.isArray(blocks)) return [];

    return blocks
        .map((block) => {
            if (!block || typeof block !== "object") return null;

            const type = block.type || "assistant";
            const items =
                type === "list" && !Array.isArray(block.items)
                    ? String(block.text || "")
                          .split("\n")
                          .map((line) => line.trim())
                          .filter(Boolean)
                    : block.items;

            return { ...block, type, items };
        })
        .filter(Boolean);
}

export async function interpretStrategy(description) {
    try {
        const { data } = await aiApi.post("/ai/interpret", { description });
        const blocks = normalizeBlocks(data?.blocks);
        if (blocks.length) {
            return { blocks, discussion: null, issues: [], verdict: "proceed" };
        }
    } catch (error) {
        console.error("AI interpretStrategy failed, falling back to mock:", error);
    }

    const { default: mock } = await import("../mock/conversation.js");
    return { blocks: normalizeBlocks(mock), discussion: null, issues: [], verdict: "proceed" };
}

export async function discussStrategy(description) {
    try {
        const { data } = await aiApi.post("/ai/discuss", { description });
        const blocks = normalizeBlocks(data?.blocks);
        if (blocks.length) {
            return {
                blocks,
                discussion: data.discussion || [],
                issues: data.issues || [],
                verdict: data.verdict || "proceed",
                possible: data.possible !== false,
                questions: data.questions || [],
                recommendations: data.recommendations || [],
                executablePlan: data.executablePlan || {},
            };
        }
    } catch (error) {
        console.error("AI discussStrategy failed, falling back to mock:", error);
    }

    const { default: mock } = await import("../mock/conversation.js");
    return { blocks: normalizeBlocks(mock), discussion: [], issues: [], verdict: "proceed", possible: true, questions: [], recommendations: [], executablePlan: {} };
}

export async function generateCode(description, platform) {
    try {
        const { data } = await aiApi.post("/ai/codegen", { description, platform });
        if (data?.code) return data.code;
    } catch (error) {
        console.error("AI generateCode failed, falling back to template:", error);
    }
    return platform === "mql5" ? "// MQL5 template fallback" : "// Pine template fallback";
}

export async function analyzePerformance(result) {
    const payload =
        result && typeof result === "object" && !Array.isArray(result)
            ? { result }
            : { metrics: result };

    try {
        const { data } = await aiApi.post("/ai/analyze", payload, { timeout: 60000 });
        return {
            analysis: data?.analysis || "",
            report: data?.report || null,
        };
    } catch (error) {
        console.error("AI analyzePerformance failed:", error);
        return { analysis: "", report: null };
    }
}

export async function respondToStrategy({
    description,
    message,
    stage,
    history = [],
    currentPlan = {},
    backtestResult = null,
}) {
    try {
        const { data } = await aiApi.post(
            "/ai/respond",
            { description, message, stage, history, currentPlan, backtestResult },
            { timeout: 120000 }
        );

        return {
            blocks: normalizeBlocks(data?.blocks),
            discussion: Array.isArray(data?.discussion) ? data.discussion : [],
            issues: Array.isArray(data?.issues) ? data.issues : [],
            verdict: data?.verdict || "proceed",
            possible: data?.possible !== false,
            questions: Array.isArray(data?.questions) ? data.questions : [],
            recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
            executablePlan:
                data?.executablePlan && typeof data.executablePlan === "object"
                    ? data.executablePlan
                    : currentPlan,
            nextStage: data?.nextStage || null,
        };
    } catch (error) {
        console.error("AI respondToStrategy failed:", error);
        return {
            blocks: [
                {
                    type: "assistant",
                    text: "I couldn't process that right now. Please try again, or tell me what you'd like to change.",
                },
            ],
            discussion: [],
            issues: [],
            verdict: "revise",
            possible: true,
            questions: [],
            recommendations: [],
            executablePlan: currentPlan,
            nextStage: null,
        };
    }
}

export default {
    isAIConfigured,
    interpretStrategy,
    discussStrategy,
    generateCode,
    analyzePerformance,
    respondToStrategy,
};