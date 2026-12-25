import Container from "../../components/common/Container/Container";
import Breadcrumbs from "../../components/seo/Breadcrumbs";
import { BreadcrumbSchema } from "../../components/seo/StructuredData";

const breadcrumbs = [
    { label: "Home", to: "/" },
    { label: "Terms of Service" },
];

function Terms() {
    return (
        <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
            <Container>
                <div className="mx-auto max-w-3xl py-16 sm:py-20">
                    <BreadcrumbSchema items={breadcrumbs} />
                    <Breadcrumbs items={breadcrumbs} />
                    <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Terms of Service</h1>
                    <p className="mt-4 leading-7 text-[var(--text-secondary)]">
                        By using Excellium, you agree to these terms.
                    </p>

                    <div className="mt-10 space-y-8 text-[var(--text-secondary)]">
                        <section>
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Product use</h2>
                            <p className="mt-3 leading-7">
                                Excellium provides AI-assisted tools for strategy drafting, analysis, backtesting, and code generation. You are responsible for
                                reviewing outputs before using them in any live trading environment.
                            </p>
                        </section>
                        <section>
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">No financial advice</h2>
                            <p className="mt-3 leading-7">
                                Excellium does not provide financial, investment, or legal advice. Trading involves risk, and past or simulated performance does
                                not guarantee future results.
                            </p>
                        </section>
                        <section>
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Accounts and responsibility</h2>
                            <p className="mt-3 leading-7">
                                You are responsible for maintaining access to your account and for the strategies, configurations, and decisions made using the
                                platform.
                            </p>
                        </section>
                        <section>
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Contact</h2>
                            <p className="mt-3 leading-7">
                                Questions about these terms: <a className="text-[var(--green-ink)] hover:underline" href="mailto:support@excellium.io">support@excellium.io</a>.
                            </p>
                        </section>
                    </div>
                </div>
            </Container>
        </main>
    );
}

export default Terms;
