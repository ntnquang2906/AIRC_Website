"use client";

import { useEffect, useRef } from "react";

// Thanh tiến trình đọc ở mép trên màn hình.
export default function ScrollProgress() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let frame = 0;
        const update = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                const progress = max > 0 ? window.scrollY / max : 0;
                if (ref.current) ref.current.style.transform = `scaleX(${progress})`;
            });
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    return (
        <div
            ref={ref}
            aria-hidden
            className="fixed left-0 top-0 z-[60] h-[3px] w-full origin-left bg-gradient-to-r from-red-500 via-red-700 to-red-900"
            style={{ transform: "scaleX(0)" }}
        />
    );
}
