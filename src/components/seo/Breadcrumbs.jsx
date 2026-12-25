import { Link } from "react-router-dom";

function Breadcrumbs({ items }) {
    if (!items?.length) return null;

    return (
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[var(--text-muted)]">
            {items.map((item, index) => (
                <span key={`${item.label}-${index}`} className="flex items-center gap-2">
                    {index > 0 && <span aria-hidden="true">/</span>}
                    {item.to ? (
                        <Link to={item.to} className="hover:text-[var(--green-ink)]">
                            {item.label}
                        </Link>
                    ) : (
                        <span className="text-[var(--text-secondary)]" aria-current="page">
                            {item.label}
                        </span>
                    )}
                </span>
            ))}
        </nav>
    );
}

export default Breadcrumbs;
