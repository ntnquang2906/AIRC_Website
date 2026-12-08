"use client";

import { useEffect, useRef, useState } from "react";

type RevealProps = {
    children: React.ReactNode;
    /** Kiểu xuất hiện: trượt lên, từ trái, từ phải, phóng to, lật 3D */
    variant?: "up" | "left" | "right" | "zoom" | "flip";
    /** Độ trễ (ms), dùng để các thẻ xuất hiện lần lượt */
    delay?: number;
    className?: string;
};

// Hiện dần khi phần tử cuộn vào màn hình, ẩn đi khi cuộn ra ngoài.
export default function Reveal({ children, variant = "up", delay = 0, className = "" }: RevealProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
            threshold: 0.12,
            rootMargin: "0px 0px -6% 0px",
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            data-reveal={variant}
            data-visible={visible}
            style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
            className={className}
        >
            {children}
        </div>
    );
}
