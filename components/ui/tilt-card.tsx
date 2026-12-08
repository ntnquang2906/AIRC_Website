"use client";

import { useRef } from "react";

type TiltCardProps = {
    children: React.ReactNode;
    /** Góc nghiêng tối đa (độ) */
    max?: number;
    className?: string;
};

// Thẻ nghiêng 3D theo vị trí chuột, kèm vệt sáng chạy theo con trỏ.
// Chỉ hoạt động với chuột (trên điện thoại giữ nguyên để không vướng thao tác cuộn).
export default function TiltCard({ children, max = 8, className = "" }: TiltCardProps) {
    const ref = useRef<HTMLDivElement>(null);
    const frame = useRef(0);

    const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== "mouse") return;
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
            el.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
            el.style.setProperty("--ry", `${(x - 0.5) * max}deg`);
            el.style.setProperty("--mx", `${x * 100}%`);
            el.style.setProperty("--my", `${y * 100}%`);
            el.dataset.active = "true";
        });
    };

    const handleLeave = () => {
        const el = ref.current;
        if (!el) return;
        cancelAnimationFrame(frame.current);
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        delete el.dataset.active;
    };

    return (
        <div className={`tilt ${className}`}>
            <div ref={ref} className="tilt-inner" onPointerMove={handleMove} onPointerLeave={handleLeave}>
                {children}
                <span className="tilt-glare" aria-hidden />
            </div>
        </div>
    );
}
