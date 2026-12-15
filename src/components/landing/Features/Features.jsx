import { Link } from "react-router-dom";
import {
    ArrowRight,
    ChartNoAxesCombined,
    CircleDot,
    Library,
    ListChecks,
    RadioTower,
    Repeat2,
    ScanLine,
} from "lucide-react";

import Container from "../../common/Container/Container";
import Section from "../../common/Section/Section";
import Card from "../../common/Card/Card";
import { features } from "../../../constants/features";

const iconMap = {
    Builder: ListChecks,
    Backtest: ChartNoAxesCombined,
    Operations: RadioTower,
    Library,
    Validator: ScanLine,
    Converter: Repeat2,
};

function Features() {
    return (
        <Section id="features" className="bg-[var(--bg-secondary)]/40">
            <Container>
                <div className="max-w-2xl">
                    <p className="text-sm text-[var(--text-muted)]">Platform modules</p>
                    <h2 className="mt-4 text-3xl font-medium leading-tight text-[var(--text-primary)] sm:text-4xl">
                        A workspace for the full strategy loop
                    </h2>
                </div>

                <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {features.map((feature) => {
                        const Icon = iconMap[feature.icon] || CircleDot;
                        const isLive = feature.status === "Live";

                        return (
                            <Card key={feature.id} className="flex h-full flex-col p-6">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-secondary)]">
                                        <Icon size={18} strokeWidth={1.5} />
                                    </div>
                                    <span className="text-xs text-[var(--text-muted)]">
                                        {feature.status}
                                    </span>
                                </div>

                                <h3 className="mt-6 text-lg font-medium text-[var(--text-primary)]">
                                    {feature.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                                    {feature.description}
                                </p>

                                <div className="mt-auto pt-6">
                                    {isLive ? (
                                        <Link
                                            to={feature.route}
                                            className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] transition-colors hover:text-[var(--green)]"
                                        >
                                            {feature.link}
                                            <ArrowRight size={14} strokeWidth={1.5} />
                                        </Link>
                                    ) : (
                                        <span className="text-sm text-[var(--text-muted)]">
                                            {feature.link}
                                        </span>
                                    )}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            </Container>
        </Section>
    );
}

export default Features;
