function IntelligencePanel({ children }) {
    return (
        <div
            className="
                rounded-3xl
                border
                border-[var(--border)]
                bg-[var(--bg-secondary)]/60
                backdrop-blur-xl
                p-4
                sm:p-6
                lg:p-8
                min-h-[320px]
                sm:min-h-[420px]
                lg:min-h-[520px]
                shadow-[0_0_40px_rgba(0,0,0,.25)]
                animate-[fadeIn_.4s]
            "
        >
            <div className="mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">

                <div
                    className="
                        flex
                        h-10
                        w-10
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        border
                        border-[var(--green)]
                        bg-[var(--green-tint)]
                        sm:h-12
                        sm:w-12
                    "
                >
                    🧠
                </div>

                <div className="min-w-0">

                    <h2 className="text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                        Excellium Intelligence
                    </h2>

                    <p className="text-sm text-[var(--text-muted)]">
                        Institutional Strategy Analysis Engine
                    </p>

                </div>

            </div>

            {children}

        </div>
    );
}

export default IntelligencePanel;