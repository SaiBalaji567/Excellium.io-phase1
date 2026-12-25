import Container from "../../components/common/Container/Container";
import Breadcrumbs from "../../components/seo/Breadcrumbs";
import { BreadcrumbSchema } from "../../components/seo/StructuredData";

const breadcrumbs = [
    { label: "Home", to: "/" },
    { label: "Privacy Policy" },
];

function Privacy() {
    return (
        <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
            <Container>
                <div className="mx-auto max-w-3xl py-16 sm:py-20">
                    <BreadcrumbSchema items={breadcrumbs} />
                    <Breadcrumbs items={breadcrumbs} />
                    <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Privacy Policy</h1>
                    <p className="mt-4 leading-7 text-[var(--text-secondary)]">
                        Excellium respects your privacy. This page explains what information we collect and how we use it.
                    </p>

                    <div className="mt-10 space-y-8 text-[var(--text-secondary)]">
                        <section>
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Information you provide</h2>
                            <p className="mt-3 leading-7">
                                When you create an account, we store your account details such as name, email address, and profile settings you choose to save.
                                Strategy descriptions and related workspace data you submit are stored to provide the product features.
                            </p>
                        </section>
                        <section>
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">How we use information</h2>
                            <p className="mt-3 leading-7">
                                We use your information to operate your account, save your strategies and workspace progress, generate AI-assisted analysis/code,
                                and improve product reliability and security.
                            </p>
                        </section>
                        <section>
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Data and security</h2>
                            <p className="mt-3 leading-7">
                                Authentication and application data are handled through configured platform services (such as Supabase). Do not store API secrets in
                                client-side code. For account or data requests, contact support.
                            </p>
                        </section>
                        <section>
                            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Contact</h2>
                            <p className="mt-3 leading-7">
                                For privacy questions, contact: <a className="text-[var(--green-ink)] hover:underline" href="mailto:support@excellium.io">support@excellium.io</a>.
                            </p>
                        </section>
                    </div>
                </div>
            </Container>
        </main>
    );
}

export default Privacy;
