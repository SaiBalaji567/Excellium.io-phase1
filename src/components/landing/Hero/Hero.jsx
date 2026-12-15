import { Link } from "react-router-dom";
import {
    ArrowRight,
    ChartNoAxesCombined,
    Check,
    CircleDot,
    ListChecks,
    Terminal,
} from "lucide-react";

import Button from "../../common/Button/Button";
import Container from "../../common/Container/Container";
import { heroContent } from "../../../constants/landing";

const commands = ["/define", "/test", "/report", "/deploy"];

function WorkflowPreview() {
    return (
        <div className="w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
                <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">AI Core</p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">Session 014 · XAUUSD · 15m</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <CircleDot size={14} className="text-[var(--green)]" />
                    Draft
                </div>
            </div>

            <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-[var(--bg-primary)] px-4 py-3 text-sm leading-6 text-[var(--text-secondary)]">
                    <span className="font-medium text-[var(--text-primary)]">You</span>
                    <p className="mt-1">Buy after a sweep of the session high, then a reclaim of the fair value gap.</p>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--green)]">
                        <ListChecks size={14} />
                        Rule set
                    </div>
                    <div className="mt-3 grid gap-2 text-sm text-[var(--text-secondary)]">
                        <div className="flex items-start gap-3">
                            <Check size={16} className="mt-0.5 shrink-0 text-[var(--green)]" />
                            <span>Entry: liquidity sweep above prior session high</span>
                        </div>
                        <div className="flex items-start gap-3">
                            <Check size={16} className="mt-0.5 shrink-0 text-[var(--green)]" />
                            <span>Filter: 15m close back inside the fair value gap</span>
                        </div>
                        <div className="flex items-start gap-3">
                            <Check size={16} className="mt-0.5 shrink-0 text-[var(--green)]" />
                            <span>Risk: 1% · stop below sweep · minimum 1:2 target</span>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl bg-[var(--bg-primary)] px-4 py-3 font-mono text-xs text-[var(--text-muted)]">
                    {commands.map((command) => (
                        <span key={command} className="mr-4 last:mr-0">{command}</span>
                    ))}
                </div>
            </div>
        </div>
    );
}

function Hero() {
    return (
        <section id="hero" className="bg-[var(--bg-primary)] py-16 sm:py-20 lg:py-24">
            <Container>
                <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
                    <div className="max-w-xl">
                        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                            <Terminal size={14} />
                            {heroContent.eyebrow}
                        </div>

                        <h1 className="mt-6 text-[clamp(2.25rem,6vw,4rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[var(--text-primary)]">
                            {heroContent.title}
                        </h1>

                        <p className="mt-6 max-w-lg text-base leading-7 text-[var(--text-secondary)] sm:text-lg sm:leading-8">
                            {heroContent.description}
                        </p>

                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Link to="/signup">
                                <Button size="lg">{heroContent.primaryButton}</Button>
                            </Link>
                            <a href="#workflow">
                                <Button variant="secondary" size="lg">
                                    {heroContent.secondaryButton}
                                </Button>
                            </a>
                        </div>

                        <p className="mt-6 font-mono text-xs text-[var(--text-muted)]">
                            /define → /test → /report → /deploy
                        </p>
                    </div>

                    <div id="workflow" className="flex justify-start lg:justify-end">
                        <WorkflowPreview />
                    </div>
                </div>

                <div className="mt-16 grid gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-3">
                    <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                        <ChartNoAxesCombined size={18} className="text-[var(--text-muted)]" />
                        Real historical candles
                    </div>
                    <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                        <ListChecks size={18} className="text-[var(--text-muted)]" />
                        Rule-by-rule review
                    </div>
                    <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                        <ArrowRight size={18} className="text-[var(--text-muted)]" />
                        Paper trading after a completed test
                    </div>
                </div>
            </Container>
        </section>
    );
}

export default Hero;
