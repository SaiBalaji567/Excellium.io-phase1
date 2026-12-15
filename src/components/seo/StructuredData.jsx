function JsonLd({ data }) {
    if (!data) return null;
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
        />
    );
}

export function FaqSchema() {
    return (
        <JsonLd
            data={{
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: [
                    {
                        "@type": "Question",
                        name: "What is Excellium?",
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: "Excellium is an AI-powered trading workspace that helps turn plain-English strategy ideas into structured trading logic, review them, backtest them, and generate code for supported platforms.",
                        },
                    },
                    {
                        "@type": "Question",
                        name: "Do I need coding experience to use Excellium?",
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: "No. You can describe your strategy in plain English. Excellium helps interpret the idea, clarify missing details, and generate strategy code. You should still review the output before using it.",
                        },
                    },
                    {
                        "@type": "Question",
                        name: "Which platforms are supported?",
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: "Excellium currently focuses on Pine Script v6 and MQL5 strategy generation workflows. Platform support may expand as the product evolves.",
                        },
                    },
                    {
                        "@type": "Question",
                        name: "Is the backtest result real trading performance?",
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: "No. Backtests are historical simulations based on available market data and the strategy model used. Past or simulated performance does not guarantee future results.",
                        },
                    },
                    {
                        "@type": "Question",
                        name: "Does Excellium place real broker orders?",
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: "No. Deployed strategies run as paper trading with simulated money and real market candles. No real broker orders are sent.",
                        },
                    },
                    {
                        "@type": "Question",
                        name: "Is my strategy data saved?",
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: "When you are signed in, your strategy workspace data can be saved to your account so you can continue where you left off.",
                        },
                    },
                ],
            }}
        />
    );
}

export function BreadcrumbSchema({ items }) {
    const SITE_URL = "https://excellium-io-phase1.vercel.app";
    return (
        <JsonLd
            data={{
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: items.map((item, index) => ({
                    "@type": "ListItem",
                    position: index + 1,
                    name: item.label,
                    item: item.to ? `${SITE_URL}${item.to}` : undefined,
                })),
            }}
        />
    );
}

export default JsonLd;
