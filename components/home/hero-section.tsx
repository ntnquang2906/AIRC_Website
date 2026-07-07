"use client";

import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/language-context";
import { homeTranslations } from "@/data/translations/home";

export default function HeroSection() {
    const { language } = useLanguage();
    const t = homeTranslations[language].hero;

    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-red-50 to-white">

            {/* Background glow */}
            <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-red-100 blur-3xl opacity-50"></div>

            <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-24 lg:py-28">

                <div className="grid items-center gap-12 md:grid-cols-2">

                    {/* LEFT */}
                    <div>
                        <h1 className="text-3xl font-semibold leading-tight text-gray-950 sm:text-4xl md:text-5xl lg:text-6xl">
                            {t.title}
                        </h1>

                        <p className="mt-5 max-w-xl text-base leading-7 text-gray-600 sm:text-lg md:text-xl">
                            {t.description}
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <Link
                                href="/about"
                                className="rounded-md bg-red-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-800"
                            >
                                {t.learnMore}
                            </Link>

                            <Link
                                href="/contact"
                                className="rounded-md border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-900 transition hover:border-red-300 hover:text-red-700"
                            >
                                {t.contactUs}
                            </Link>
                        </div>
                    </div>

                    {/* RIGHT - IMAGE FIXED */}
                    <div className="relative w-full h-[320px] sm:h-[380px] md:h-[420px] rounded-xl overflow-hidden shadow-md">
                        <Image
                            src="/images/AI.png"
                            alt="AI Research"
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>

                </div>
            </div>
        </section>
    );
}