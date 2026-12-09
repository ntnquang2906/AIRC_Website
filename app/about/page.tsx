"use client";

import { useEffect } from "react";
import PageHeader from "@/components/ui/page-header";
import ImageCarousel from "@/components/ui/image-carousel";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { aboutTranslations } from "@/data/translations/about";
import { scrollToCenter } from "@/lib/scroll";

export default function AboutPage() {
    const { language } = useLanguage();
    const t = aboutTranslations[language];
    const { activities } = useContent();

    // Đến từ link "Sứ mệnh" / "Tầm nhìn" ở footer (/about#mission, /about#vision):
    // cuộn tới tiêu đề tương ứng và đặt nó ở giữa màn hình.
    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            const id = window.location.hash.slice(1);
            if (id === "mission" || id === "vision") scrollToCenter(id);
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    // Ảnh của mọi hoạt động (ảnh chính + ảnh phụ), mới nhất trước.
    const images = [
        ...new Set(activities[language].flatMap((a) => [a.image, ...(a.gallery ?? [])]).filter((src): src is string => Boolean(src))),
    ];

    return (
        <div className="bg-white">

            <PageHeader title={t.pageTitle} description={t.pageDescription} />

            <section className="bg-white">
                <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 sm:py-16 md:grid-cols-2 md:items-center md:gap-12 md:py-20">
                    <div>
                        <h2 id="mission" className="text-3xl font-semibold text-gray-950 sm:text-4xl md:text-5xl">
                            {t.missionTitle}
                        </h2>
                        <p className="mt-5 text-base leading-7 text-gray-600 sm:mt-6 sm:text-lg sm:leading-8">
                            {t.missionDescription}
                        </p>

                        <h2 id="vision" className="mt-10 text-3xl font-semibold text-gray-950 sm:mt-12 sm:text-4xl md:text-5xl">
                            {t.visionTitle}
                        </h2>
                        <p className="mt-5 text-base leading-7 text-gray-600 sm:mt-6 sm:text-lg sm:leading-8">
                            {t.visionDescription}
                        </p>
                    </div>

                    {/* Ảnh các hoạt động của trung tâm, tự đổi lần lượt (chỉ ảnh, không số đếm / chú thích) */}
                    <ImageCarousel
                        bare
                        images={images}
                        alt={language === "vi" ? "Hoạt động của AIRC" : "AIRC activities"}
                        className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-xl md:rounded-3xl"
                        sizes="(min-width: 768px) 600px, 100vw"
                    />
                </div>
            </section>

        </div>
    );
}