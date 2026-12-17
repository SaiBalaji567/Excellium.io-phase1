import { faqs } from "../../constants/faqs";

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
                mainEntity: faqs.map(({ question, answer }) => ({
                    "@type": "Question",
                    name: question,
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: answer,
                    },
                })),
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
