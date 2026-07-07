"use client";

import { useLanguage } from "@/context/language-context";
import { homeTranslations } from "@/data/translations/home";
import Image from "next/image";

export default function AboutPreview() {
    const { language } = useLanguage();
    const t = homeTranslations[language].about;

    return (
        <section className="relative bg-[#fff8f8] overflow-hidden">

            {/* Background glow */}
            <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-red-100 blur-3xl opacity-40"></div>

            <div className="relative mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">

                <div className="grid gap-12 md:grid-cols-2 md:items-center">

                    {/* LEFT */}
                    <div>
                        <h2 className="text-3xl font-semibold text-gray-950 sm:text-4xl md:text-5xl">
                            {t.title}
                        </h2>

                        <p className="mt-5 text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
                            {t.paragraph1}
                        </p>

                        <p className="mt-4 text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
                            {t.paragraph2}
                        </p>

                        {/* STATS - CLEAN STYLE */}
                        <div className="mt-10 grid grid-cols-3 text-center">

                            <div className="border-r border-gray-200">
                                <p className="text-2xl font-bold text-red-700 sm:text-3xl">100+</p>
                                <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                                    {t.stats.members}
                                </p>
                            </div>

                            <div className="border-r border-gray-200">
                                <p className="text-2xl font-bold text-red-700 sm:text-3xl">10+</p>
                                <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                                    {t.stats.projects}
                                </p>
                            </div>

                            <div>
                                <p className="text-2xl font-bold text-red-700 sm:text-3xl">3+</p>
                                <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                                    {t.stats.experience}
                                </p>
                            </div>

                        </div>
                    </div>

                    {/* RIGHT - IMAGE */}
                    <div className="relative">
                        <div className="relative w-full h-[300px] sm:h-[360px] md:h-[420px] rounded-2xl overflow-hidden shadow-md">
                            <Image
                                src="/images/lab_pic.jpg"
                                alt="AIRC Lab"
                                fill
                                className="object-cover"
                            />

                            {/* Overlay nhẹ */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}