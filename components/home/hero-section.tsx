"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { useLanguage } from "@/context/language-context";
import { homeTranslations } from "@/data/translations/home";

// Các hướng nghiên cứu của trung tâm (theo slide "Introduction to AIRC 2024-2026" và các hướng mới của lab),
// hiện cùng lúc thành các nhãn nổi quanh ảnh. pos: vị trí so với khung ảnh; main: luôn hiện kể cả màn hình nhỏ
// (các nhãn còn lại chỉ hiện khi ảnh đủ rộng, tránh chồng lên nhau).
const directions: { vi: string; en: string; pos: React.CSSProperties; main?: boolean }[] = [
    // bên trái
    { vi: "Học máy", en: "Machine Learning", pos: { top: "5%", left: "-5%" }, main: true },
    { vi: "Bản sao số", en: "Digital Twin", pos: { top: "28%", left: "5%" }, main: true },
    { vi: "Logic mờ & tính toán mềm", en: "Fuzzy Logic & Soft Computing", pos: { top: "52%", left: "-7%" } },
    { vi: "IoT & dữ liệu cảm biến", en: "IoT & Sensor Data", pos: { top: "77%", left: "4%" } },
    // bên phải
    { vi: "Thị giác máy tính", en: "Computer Vision", pos: { top: "-3%", right: "8%" }, main: true },
    { vi: "Xử lý ngôn ngữ tự nhiên", en: "Natural Language Processing", pos: { top: "18%", right: "-6%" } },
    { vi: "Dự báo chuỗi thời gian", en: "Time-series Forecasting", pos: { top: "40%", right: "1%" }, main: true },
    { vi: "Hệ gợi ý & khai phá dữ liệu", en: "Recommender Systems & Data Mining", pos: { top: "62%", right: "-5%" } },
    { vi: "Trí tuệ đa phương tiện", en: "Multimedia Intelligence", pos: { top: "86%", right: "10%" } },
];

export default function HeroSection() {
    const { language } = useLanguage();
    const t = homeTranslations[language].hero;
    const sectionRef = useRef<HTMLElement>(null);
    const frame = useRef(0);

    // Vị trí chuột trong khung hero (-1 → 1), dùng cho hiệu ứng thị sai 3D.
    const handleMove = (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== "mouse") return;
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const py = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
            el.style.setProperty("--px", px.toFixed(3));
            el.style.setProperty("--py", py.toFixed(3));
        });
    };

    const handleLeave = () => {
        sectionRef.current?.style.setProperty("--px", "0");
        sectionRef.current?.style.setProperty("--py", "0");
    };

    return (
        <section
            ref={sectionRef}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            className="page-hero relative overflow-hidden bg-gradient-to-b from-red-50 via-white to-white [--px:0] [--py:0]"
        >
            {/* Quầng sáng nền, trôi ngược chiều chuột */}
            <div
                aria-hidden
                className="pointer-events-none absolute -left-24 top-24 -z-10 h-80 w-80 rounded-full bg-red-200/50 blur-3xl transition-transform duration-700 ease-out"
                style={{ transform: "translate3d(calc(var(--px) * -40px), calc(var(--py) * -40px), 0)" }}
            />

            <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-24 lg:px-8 lg:py-28">
                <div className="grid items-center gap-14 md:grid-cols-2">
                    {/* LEFT */}
                    <div>
                        <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 shadow-sm backdrop-blur">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-600" />
                            AIRC · VNU
                        </span>

                        <h1 className="animate-fade-up mt-5 text-3xl font-bold leading-tight tracking-tight text-gray-950 [animation-delay:100ms] sm:text-4xl lg:text-5xl">
                            {t.title}
                        </h1>

                        <p className="animate-fade-up mt-5 max-w-xl text-base leading-7 text-gray-600 [animation-delay:200ms] sm:text-lg">
                            {t.description}
                        </p>

                        <div className="animate-fade-up mt-8 flex flex-wrap gap-4 [animation-delay:300ms]">
                            <Link
                                href="/about"
                                className="rounded-md bg-red-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-red-700/25 transition duration-300 hover:-translate-y-0.5 hover:bg-red-800 hover:shadow-xl hover:shadow-red-700/35"
                            >
                                {t.learnMore}
                            </Link>

                            <Link
                                href="/contact"
                                className="rounded-md border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition duration-300 hover:-translate-y-0.5 hover:border-red-300 hover:text-red-700 hover:shadow-lg"
                            >
                                {t.contactUs}
                            </Link>
                        </div>
                    </div>

                    {/* RIGHT – ảnh nghiêng 3D theo chuột, các nhãn nổi phía trước */}
                    <div className="animate-fade-up [animation-delay:250ms] [perspective:1200px]">
                        <div
                            className="relative transition-transform duration-500 ease-out [transform-style:preserve-3d]"
                            style={{
                                transform:
                                    "rotateY(calc(-8deg + var(--px) * 10deg)) rotateX(calc(4deg - var(--py) * 8deg))",
                            }}
                        >
                            <div className="relative h-[320px] w-full overflow-hidden rounded-2xl shadow-2xl shadow-red-950/25 ring-1 ring-black/5 sm:h-[380px] md:h-[420px]">
                                <Image
                                    src="/images/AI.png"
                                    alt="AI Research"
                                    fill
                                    className="object-cover"
                                    priority
                                />
                                <div className="absolute inset-0 bg-gradient-to-tr from-red-950/30 via-transparent to-white/10" />
                            </div>

                            {/* Khung viền lệch phía sau tạo chiều sâu */}
                            <div
                                aria-hidden
                                className="absolute inset-0 -z-10 rounded-2xl border-2 border-red-300/60"
                                style={{ transform: "translate3d(18px, 18px, -60px)" }}
                            />

                            <ul aria-label={language === "vi" ? "Hướng nghiên cứu" : "Research directions"}>
                                {directions.map((d, i) => (
                                    // Lớp ngoài: vị trí + đẩy ra trước theo trục Z (mỗi nhãn một độ sâu); lớp trong: bồng bềnh lên xuống.
                                    <li
                                        key={d.en}
                                        className={`absolute ${d.main ? "" : "hidden sm:block md:hidden lg:block"}`}
                                        style={{ ...d.pos, transform: `translateZ(${50 + (i % 4) * 20}px)` }}
                                    >
                                        <span
                                            className="animate-float block whitespace-nowrap rounded-xl border border-white/60 bg-white/85 px-2.5 py-1.5 text-xs font-semibold text-gray-800 shadow-xl backdrop-blur lg:px-3 lg:py-2"
                                            style={{ animationDelay: `${(i % 5) * 0.7}s` }}
                                        >
                                            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-red-600 align-middle" />
                                            {d[language]}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
