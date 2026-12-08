"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/language-context";
import { homeTranslations } from "@/data/translations/home";
import Reveal from "@/components/ui/reveal";
import TiltCard from "@/components/ui/tilt-card";

// Số đếm tăng dần mỗi khi cuộn tới.
function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    // Mặc định hiện số cuối (cho máy chưa chạy JS và người tắt hiệu ứng chuyển động).
    const [current, setCurrent] = useState(value);

    useEffect(() => {
        const el = ref.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let frame = 0;
        const observer = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            if (!entry.isIntersecting) {
                setCurrent(0);
                return;
            }
            const start = performance.now();
            const tick = (now: number) => {
                const p = Math.min((now - start) / 1400, 1);
                setCurrent(Math.round(value * (1 - Math.pow(1 - p, 3))));
                if (p < 1) frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        }, { threshold: 0.5 });
        observer.observe(el);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [value]);

    return (
        <span ref={ref}>
            {current}
            {suffix}
        </span>
    );
}

// Năm thành lập trung tâm: số "Năm kinh nghiệm" tự tăng mỗi năm (2026 → 3, 2027 → 4, ...).
const FOUNDED_YEAR = 2023;

export default function AboutPreview() {
    const { language } = useLanguage();
    const t = homeTranslations[language].about;

    const stats = [
        { value: 100, label: t.stats.members },
        { value: 10, label: t.stats.projects },
        { value: Math.max(new Date().getFullYear() - FOUNDED_YEAR, 1), label: t.stats.experience },
    ];

    return (
        <section className="relative overflow-hidden bg-[#fff8f8]">
            {/* Background glow */}
            <div className="animate-float-slow absolute -left-20 top-10 h-72 w-72 rounded-full bg-red-100 opacity-60 blur-3xl"></div>

            <div className="relative mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-24">
                {/* Màn hình rộng: cột ảnh rộng hơn cột chữ, khung ảnh cao bằng khối chữ (khối chữ gọn để ảnh nhóm rất ngang không bị cắt hai bên) */}
                <div className="grid gap-10 xl:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] xl:items-stretch">
                    {/* LEFT */}
                    <Reveal variant="left" className="flex flex-col justify-center">
                        <span className="block h-1 w-12 rounded-full bg-red-700" />
                        <h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-950 md:text-4xl">
                            {t.title}
                        </h2>

                        <p className="mt-5 text-base leading-7 text-gray-600 sm:text-lg sm:leading-8 xl:mt-4 xl:text-base xl:leading-7">
                            {t.paragraph1}
                        </p>

                        <div className="mt-8 grid grid-cols-3 gap-3 xl:mt-6">
                            {stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-2xl border border-red-100 bg-white/80 px-2 py-4 text-center shadow-sm xl:py-3 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-red-300 hover:shadow-lg hover:shadow-red-900/10"
                                >
                                    <p className="text-2xl font-bold text-red-700 sm:text-3xl">
                                        <CountUp value={stat.value} suffix="+" />
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500 sm:text-sm">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </Reveal>

                    {/* RIGHT - IMAGE: màn hình nhỏ giữ tỉ lệ (cắt bớt trần); màn hình rộng kéo cao bằng khối chữ.
                        Ảnh căn theo đáy nên phần bị cắt (nếu có) là trần nhà. */}
                    <Reveal variant="right" delay={120} className="xl:h-full">
                        <TiltCard max={6} className="h-full [&>.tilt-inner]:h-full">
                            <div className="relative aspect-[960/380] overflow-hidden rounded-2xl shadow-2xl shadow-red-950/20 xl:aspect-auto xl:h-full xl:min-h-[280px]">
                                <Image
                                    src="/images/lab_pic.jpg"
                                    alt="AIRC Lab"
                                    fill
                                    sizes="(min-width: 1280px) 720px, 100vw"
                                    className="object-cover object-bottom"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                            </div>
                        </TiltCard>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}
