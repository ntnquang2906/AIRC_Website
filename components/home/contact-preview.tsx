"use client";

import Link from "next/link";
import { useLanguage } from "@/context/language-context";
import { homeTranslations } from "@/data/translations/home";
import Reveal from "@/components/ui/reveal";
import TiltCard from "@/components/ui/tilt-card";

export default function ContactPreview() {
    const { language } = useLanguage();
    const t = homeTranslations[language].contact;

    return (
        <section className="bg-white">
            <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                <Reveal variant="zoom">
                    <TiltCard max={4}>
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-700 via-red-800 to-red-950 px-6 py-14 text-center shadow-2xl shadow-red-950/30 sm:px-12 sm:py-16">
                            {/* Lưới phối cảnh và quầng sáng trang trí */}
                            <div
                                aria-hidden
                                className="absolute inset-x-[-20%] bottom-[-60%] h-full opacity-30 [background-image:linear-gradient(to_right,rgba(255,255,255,.25)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.25)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:linear-gradient(to_bottom,transparent,black)] [transform:perspective(400px)_rotateX(60deg)]"
                            />
                            <div aria-hidden className="animate-float-slow absolute -right-16 -top-16 h-64 w-64 rounded-full bg-red-400/30 blur-3xl" />

                            <h2 className="relative text-3xl font-bold tracking-tight text-white sm:text-4xl">
                                {t.title}
                            </h2>

                            <p className="relative mx-auto mt-4 max-w-2xl text-base leading-7 text-red-100 sm:mt-5 sm:text-lg sm:leading-8">
                                {t.subtitle}
                            </p>

                            <div className="relative mt-8 sm:mt-10">
                                <Link
                                    href="/contact"
                                    className="inline-flex rounded-full bg-white px-7 py-3 text-sm font-semibold text-red-800 shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-black/30 sm:text-base"
                                >
                                    {t.button} →
                                </Link>
                            </div>
                        </div>
                    </TiltCard>
                </Reveal>
            </div>
        </section>
    );
}
