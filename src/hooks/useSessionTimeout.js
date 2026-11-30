import { useEffect, useRef } from "react";

// Auto sign-out after a period of inactivity.
const INACTIVITY_MS = 30 * 60 * 1000; // 30 minutes

export function useSessionTimeout(isAuthenticated, onTimeout) {
    const timerRef = useRef(null);

    useEffect(() => {
        if (!isAuthenticated) return;

        function reset() {
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => {
                onTimeout?.();
            }, INACTIVITY_MS);
        }

        const events = ["mousedown", "keydown", "touchstart", "scroll", "mousemove"];
        events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
        reset();

        return () => {
            events.forEach((e) => window.removeEventListener(e, reset));
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [isAuthenticated, onTimeout]);
}