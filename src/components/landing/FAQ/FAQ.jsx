import { useState } from "react";
import { ChevronDown } from "lucide-react";

import Container from "../../common/Container/Container";
import Section from "../../common/Section/Section";

const faqs = [
    {
        question: "What is Excellium?",
        answer:
            "Excellium is a trading workspace that turns plain-English strategy ideas into structured rules, then lets you review, backtest, and generate code for supported platforms.",
    },
    {
        question: "Do I need coding experience to use Excellium?",
        answer:
            "No. You start by describing your strategy in plain English. Excellium helps interpret the idea and surface missing details, and you should review the output before using it.",
    },
    {
        question: "Which platforms are supported?",
        answer:
            "The current workflows focus on Pine Script v6 and MQL5 strategy generation. Platform support may expand over time.",
    },
    {
        question: "Is a backtest the same as live trading performance?",
        answer:
            "No. A backtest is a historical simulation based on available market data and the strategy model used. Simulated results do not guarantee future results.",
    },
    {
        question: "Does Excellium place real broker orders?",
        answer:
            "No. Deployed strategies run as paper trading with simulated money and real market candles. No real broker orders are sent.",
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
                <div className="max-w-2xl">
                    <p className="text-sm text-[var(--text-muted)]">Questions</p>
                    <h2 className="mt-4 text-3xl font-medium leading-tight text-[var(--text-primary)] sm:text-4xl">
                        Frequently asked questions
                    </h2>
                </div>

                <div className="mx-auto mt-12 max-w-4xl border-t border-[var(--border)]">
                    {faqs.map((faq, index) => {
                        const isOpen = openIndex === index;
                        const contentId = `faq-panel-${index}`;

                        return (
                            <div key={faq.question} className="border-b border-[var(--border)]">
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    aria-controls={contentId}
                                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                                >
                                    <span className="text-base font-medium text-[var(--text-primary)]">
                                        {faq.question}
                                    </span>
                                    <ChevronDown
                                        size={18}
                                        strokeWidth={1.5}
                                        className={`shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                                    />
                                </button>
                                {isOpen && (
                                    <div id={contentId} className="pb-6 pr-8">
                                        <p className="max-w-3xl leading-7 text-[var(--text-secondary)]">
                                            {faq.answer}
                                        </p>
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
