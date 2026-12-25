import Container from "../common/Container/Container";

function AuthCard({ title, subtitle, children }) {
    return (
        <section className="relative min-h-screen overflow-hidden bg-[var(--bg-primary)]">

            {/* Background Glow */}
            <div className="pointer-events-none absolute left-1/2 top-20 h-[min(520px,90vw)] w-[min(520px,90vw)] -translate-x-1/2 rounded-full bg-[var(--green-tint)] blur-[140px]" />

            {/* Grid */}
            <div
                className="absolute inset-0 opacity-[0.04]"
                style={{
                    backgroundImage: `
                        linear-gradient(var(--grid-line) 1px, transparent 1px),
                        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)
                    `,
                    backgroundSize: "40px 40px",
                }}
            />

            <Container>
                <div className="relative flex min-h-screen items-center justify-center py-10 sm:py-20">

                    <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface-soft)] p-6 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,.45)] sm:p-10">

                        {/* Logo */}
                        <h1 className="text-center font-mono text-2xl font-bold tracking-[0.16em] text-[var(--text-primary)] sm:text-3xl sm:tracking-[0.2em]">
                            EXCELLIUM
                        </h1>

                        {/* Heading */}
                        <h2 className="mt-8 text-center text-2xl font-semibold text-[var(--text-primary)] sm:mt-10 sm:text-3xl">
                            {title}
                        </h2>

                        {/* Subtitle */}
                        <p className="mx-auto mt-4 max-w-sm text-center text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
                            {subtitle}
                        </p>

                        {/* Content */}
                        <div className="mt-8 sm:mt-10">
                            {children}
                        </div>

                    </div>

                </div>
            </Container>

        </section>
    );
}

export default AuthCard;