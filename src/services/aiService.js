import { aiApi } from "./api";

export function isAIConfigured() {
    return true;
}

export async function interpretStrategy(description) {
    try {
        const { data } = await aiApi.post("/ai/interpret", { description });
        if (Array.isArray(data?.blocks) && data.blocks.length) {
            return { blocks: data.blocks, discussion: null, issues: [], verdict: "proceed" };
        }
    } catch (error) {
        console.error("AI interpretStrategy failed, falling back to mock:", error);
    }

    const { default: mock } = await import("../mock/conversation.js");
    return { blocks: mock, discussion: null, issues: [], verdict: "proceed" };
}

export async function discussStrategy(description) {
    try {
        const { data } = await aiApi.post("/ai/discuss", { description });
        if (Array.isArray(data?.blocks) && data.blocks.length) {
            return {
                blocks: data.blocks,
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
    return { blocks: mock, discussion: [], issues: [], verdict: "proceed", possible: true, questions: [], recommendations: [], executablePlan: {} };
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

export async function analyzePerformance(metrics) {
    try {
        const { data } = await aiApi.post("/ai/analyze", { metrics });
        if (data?.analysis) return data.analysis;
    } catch (error) {
        console.error("AI analyzePerformance failed, falling back to mock:", error);
    }
    return "The strategy demonstrates a positive simulated expectancy.";
}

export default { isAIConfigured, interpretStrategy, discussStrategy, generateCode, analyzePerformance };