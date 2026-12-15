import clsx from "clsx";

function Button({
    children,
    variant = "primary",
    size = "md",
    type = "button",
    className = "",
    disabled = false,
    ...props
}) {
    const base =
        "inline-flex items-center justify-center rounded-xl font-mono font-medium transition-colors duration-150 focus:outline-none focus:ring-2 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

    const variants = {
        primary:
            "bg-[var(--green)] text-black hover:bg-[var(--green-light)] focus:ring-[var(--green)]/40",

        secondary:
            "border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--text-muted)] hover:bg-[var(--bg-card)] focus:ring-[var(--green)]/30",

        ghost:
            "bg-transparent text-[var(--green)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] focus:ring-[var(--green)]/30",
    };

    const sizes = {
        sm: "px-4 py-2 text-sm",
        md: "px-5 py-3 text-sm",
        lg: "px-6 py-3 text-sm",
    };

    return (
        <button
            type={type}
            disabled={disabled}
            className={clsx(
                base,
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        >
            {children}
        </button>
    );
}

export default Button;
