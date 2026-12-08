"use client";

import PageHeader from "@/components/ui/page-header";
import { useLanguage } from "@/context/language-context";
import { aboutTranslations } from "@/data/translations/about";
import Image from "next/image";

export default function AboutPage() {
    const { language } = useLanguage();
    const t = aboutTranslations[language];

    return (
        <div className="bg-white">

            <PageHeader title={t.pageTitle} description={t.pageDescription} />

            <section className="bg-white">
                <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 sm:py-16 md:grid-cols-2 md:items-center md:gap-12 md:py-20">
                    <div>
                        <h2 className="text-3xl font-semibold text-gray-950 sm:text-4xl md:text-5xl">
                            {t.missionTitle}
                        </h2>
                        <p className="mt-5 text-base leading-7 text-gray-600 sm:mt-6 sm:text-lg sm:leading-8">
                            {t.missionDescription}
                        </p>

                        <h2 className="mt-10 text-3xl font-semibold text-gray-950 sm:mt-12 sm:text-4xl md:text-5xl">
                            {t.visionTitle}
                        </h2>
                        <p className="mt-5 text-base leading-7 text-gray-600 sm:mt-6 sm:text-lg sm:leading-8">
                            {t.visionDescription}
                        </p>
                    </div>

                    <div className="flex items-center justify-center">
                        {/* Ảnh nhóm rất ngang: cắt bớt phần trần (khung thấp hơn ảnh gốc 960×441, căn theo đáy) */}
                        <div className="relative aspect-[960/340] w-full overflow-hidden rounded-2xl shadow-xl md:rounded-3xl">
                            <Image
                                src="/images/lab_pic.jpg"
                                alt="AIRC About"
                                fill
                                sizes="(min-width: 768px) 50vw, 100vw"
                                className="object-cover object-bottom"
                            />
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
}