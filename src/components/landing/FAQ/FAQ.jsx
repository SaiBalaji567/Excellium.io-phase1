import { useState } from "react";
import { ChevronDown } from "lucide-react";

import Container from "../../common/Container/Container";
import Section from "../../common/Section/Section";
import { faqs } from "../../../constants/faqs";

function FAQ() {
    const [openIndex, setOpenIndex] = useState(0);

    return (
        <Section id="faq">
            <Container>
                <div className="mx-auto max-w-3xl text-center">
                    <span className="inline-flex rounded-full border border-[var(--green-tint-20)] bg-[var(--green-tint)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--green-ink)]">
                        FAQ
                    </span>
                    <h2 className="mt-6 text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl md:text-5xl">
                        Frequently asked questions
                    </h2>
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
                                        className={`shrink-0 text-[var(--green-ink)] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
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
