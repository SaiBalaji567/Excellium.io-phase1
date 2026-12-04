import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Button from "../../common/Button/Button";
import Container from "../../common/Container/Container";
import { heroContent } from "../../../constants/landing";

function Hero() {
    const sectionRef = useRef(null);
    const glowRef = useRef(null);
    const rafRef = useRef(0);
    const targetRef = useRef({ x: 50, y: 35 });
    const currentRef = useRef({ x: 50, y: 35 });

    useEffect(() => {
        const section = sectionRef.current;
        const glow = glowRef.current;
        if (!section || !glow) return undefined;

        const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const setGlow = (xPct, yPct) => {
            glow.style.left = `${xPct}%`;
            glow.style.top = `${yPct}%`;
        };

        // Initial position.
        setGlow(currentRef.current.x, currentRef.current.y);

        if (!finePointer || reduceMotion) {
            // Touch/no-hover devices: gentle ambient drift (static when reduced motion is preferred).
            if (!reduceMotion) glow.classList.add("hero-glow-ambient");
            return undefined;
        }

        let lastPointer = null;

        const animate = () => {
            rafRef.current = 0;
            const cur = currentRef.current;
            const tgt = targetRef.current;
            // Smooth easing toward cursor.
            cur.x += (tgt.x - cur.x) * 0.12;
            cur.y += (tgt.y - cur.y) * 0.12;
            setGlow(cur.x, cur.y);

            const dx = Math.abs(tgt.x - cur.x);
            const dy = Math.abs(tgt.y - cur.y);
            if (dx > 0.05 || dy > 0.05) {
                rafRef.current = window.requestAnimationFrame(animate);
            }
        };

        const requestTick = () => {
            if (!rafRef.current) rafRef.current = window.requestAnimationFrame(animate);
        };

        const updateTargetFromPointer = (clientX, clientY) => {
            const rect = section.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const x = ((clientX - rect.left) / rect.width) * 100;
            const y = ((clientY - rect.top) / rect.height) * 100;
            targetRef.current = {
                x: Math.max(10, Math.min(90, x)),
                y: Math.max(10, Math.min(90, y)),
            };
            requestTick();
        };

        const onMove = (e) => {
            lastPointer = { x: e.clientX, y: e.clientY };
            updateTargetFromPointer(e.clientX, e.clientY);
        };

        const onLeave = () => {
            lastPointer = null;
            targetRef.current = { x: 50, y: 35 };
            requestTick();
        };

        const onScroll = () => {
            if (!lastPointer) return;
            const rect = section.getBoundingClientRect();
            const inside =
                lastPointer.x >= rect.left &&
                lastPointer.x <= rect.right &&
                lastPointer.y >= rect.top &&
                lastPointer.y <= rect.bottom;
            if (!inside) {
                targetRef.current = { x: 50, y: 35 };
                requestTick();
                return;
            }
            updateTargetFromPointer(lastPointer.x, lastPointer.y);
        };

        section.addEventListener("pointermove", onMove);
        section.addEventListener("pointerleave", onLeave);
        window.addEventListener("scroll", onScroll, { passive: true });

        return () => {
            section.removeEventListener("pointermove", onMove);
            section.removeEventListener("pointerleave", onLeave);
            window.removeEventListener("scroll", onScroll);
            if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
        };
    }, []);

    return (
        <section
            ref={sectionRef}
            id="hero"
            className="relative overflow-hidden bg-[var(--bg-primary)] pb-14 pt-8 sm:pb-20 sm:pt-12 lg:pb-24 lg:pt-14"
        >
            {/* Background Glow (follows cursor on desktop, ambient on touch) */}
            <div
                ref={glowRef}
                className="pointer-events-none absolute h-[min(560px,92vw)] w-[min(560px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(45,227,139,0.22)_0%,rgba(45,227,139,0.10)_28%,rgba(45,227,139,0.03)_55%,transparent_72%)] blur-3xl transition-opacity duration-300"
                style={{ left: "50%", top: "35%" }}
            />

            {/* Secondary static glow for depth */}
            <div className="pointer-events-none absolute right-[10%] top-[15%] h-[min(260px,50vw)] w-[min(260px,50vw)] rounded-full bg-[var(--green)]/5 blur-[100px]" />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,227,139,0.08),transparent_55%)]" />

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
                <div className="relative mx-auto max-w-7xl">

                    <div className="fade-up rounded-3xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-8 backdrop-blur-xl sm:px-8 sm:py-10 md:px-16 md:py-12">

                        <p className="font-mono text-[clamp(2rem,8vw,4.75rem)] font-bold leading-none tracking-[0.12em] text-[var(--text-primary)] sm:tracking-[0.18em]">
                            EXCELLIUM
                        </p>

                        {/* Eyebrow */}
                        <span className="mt-5 inline-flex max-w-full select-none items-center rounded-full border border-[var(--green)]/20 bg-[var(--green)]/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--green)] sm:mt-6 sm:text-xs sm:tracking-[0.3em]">
                            {heroContent.eyebrow}
                        </span>

                        {/* Heading */}
                        <h1 className="mt-8 font-mono text-[clamp(2rem,8vw,4.5rem)] font-semibold leading-[1.1] tracking-tight text-[var(--text-primary)]">
                            Build institutional-grade
                            <br className="hidden sm:block" />
                            <span className="sm:hidden"> </span>
                            trading strategies
                            <br className="hidden sm:block" />
                            <span className="sm:hidden"> </span>
                            with <span className="text-[var(--green)]">AI.</span>
                        </h1>

                        {/* Description */}
                        <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--text-secondary)] sm:text-lg sm:leading-8">
                            {heroContent.description}
                        </p>

                        {/* CTA */}
                        <div className="mt-10 flex flex-col gap-4 sm:mt-12 sm:flex-row sm:gap-5">

                            <Link
                                to="/signup"
                                aria-label="Start Building"
                            >
                                <Button size="lg">
                                    {heroContent.primaryButton}
                                </Button>
                            </Link>

                            <a
                                href="#features"
                                aria-label="Explore Features"
                            >
                                <Button
                                    variant="secondary"
                                    size="lg"
                                >
                                    {heroContent.secondaryButton}
                                </Button>
                            </a>

                        </div>

                        {/* Highlights */}
                        <div className="mt-16 grid gap-5 border-t border-[var(--border)] pt-10 md:grid-cols-3">

                            <div className="rounded-2xl border border-transparent bg-[var(--bg-secondary)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--green)]">
                                <p className="font-mono text-3xl font-bold text-[var(--green)]">
                                    AI
                                </p>

                                <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                                    Natural Language → Strategy Generation
                                </p>
                            </div>

                            <div className="rounded-2xl border border-transparent bg-[var(--bg-secondary)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--green)]">
                                <p className="font-mono text-3xl font-bold text-[var(--green)]">
                                    MQL5
                                </p>

                                <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                                    Pine Script & MetaTrader Automation
                                </p>
                            </div>

                            <div className="rounded-2xl border border-transparent bg-[var(--bg-secondary)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--green)]">
                                <p className="font-mono text-3xl font-bold text-[var(--green)]">
                                    24/7
                                </p>

                                <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                                    Build • Backtest • Optimize • Deploy
                                </p>
                            </div>

                        </div>

                        {/* Bottom Note */}
                        <p className="mt-10 font-mono text-xs tracking-wide text-[var(--text-muted)]">
                            {heroContent.note}
                        </p>

                    </div>

                </div>
            </Container>
        </section>
    );
}

export default Hero;