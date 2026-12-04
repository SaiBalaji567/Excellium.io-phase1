import { useState } from "react";
import { ChevronDown } from "lucide-react";

import Container from "../../common/Container/Container";
import Section from "../../common/Section/Section";

const faqs = [
    {
        question: "What is Excellium?",
        answer:
            "Excellium is an AI-powered trading workspace that helps you turn plain-English strategy ideas into structured trading logic, review them, backtest them, and generate code for supported platforms.",
    },
    {
        question: "Do I need coding experience to use Excellium?",
        answer:
            "No. You can describe your strategy in plain English. Excellium helps interpret the idea, clarify missing details, and generate strategy code. You should still review the output before using it.",
    },
    {
        question: "Which platforms are supported?",
        answer:
            "Excellium currently focuses on Pine Script v6 and MQL5 strategy generation workflows. Platform support may expand as the product evolves.",
    },
    {
        question: "Is the backtest result real trading performance?",
        answer:
            "No. Backtests are historical simulations based on available market data and the strategy model used. Past or simulated performance does not guarantee future results.",
    },
    {
        question: "Can Excellium execute trades automatically?",
        answer:
            "Trade automation is part of the Excellium roadmap. The current product focuses on strategy generation, review, and backtesting workflows before live execution features are connected.",
    },
    {
        question: "Is my strategy data saved?",
        answer:
            "When you are signed in, your strategy workspace data can be saved to your account so you can continue where you left off.",
    },
];

function FAQ() {
    const [openIndex, setOpenIndex] = useState(0);

    return (
        <Section id="faq">
            <Container>
                <div className="mx-auto max-w-3xl text-center">
                    <span className="inline-flex rounded-full border border-[var(--green)]/20 bg-[var(--green)]/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--green)]">
                        FAQ
                    </span>
                    <h2 className="mt-6 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl md:text-5xl">
                        Frequently asked questions
                    </h2>
                    <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">
                        Quick answers about how Excellium works and what to expect in the current phase.
                    </p>
                </div>

                <div className="mx-auto mt-12 max-w-4xl space-y-4">
                    {faqs.map((faq, index) => {
                        const isOpen = openIndex === index;
                        const contentId = `faq-panel-${index}`;
                        return (
                            <div
                                key={faq.question}
                                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)]/55"
                            >
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    aria-controls={contentId}
                                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                                >
                                    <span className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                                        {faq.question}
                                    </span>
                                    <ChevronDown
                                        size={20}
                                        className={`shrink-0 text-[var(--green)] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                                    />
                                </button>
                                {isOpen && (
                                    <div id={contentId} className="px-5 pb-5 sm:px-6 sm:pb-6">
                                        <p className="leading-7 text-[var(--text-secondary)]">{faq.answer}</p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </Container>
        </Section>
    );
}

export default FAQ;
