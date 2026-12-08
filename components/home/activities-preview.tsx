"use client";

import Link from "next/link";
import SectionHeading from "@/components/ui/section-heading";
import ActivityCard from "@/components/cards/activity-card";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { homeTranslations } from "@/data/translations/home";
import { PIN_LIMITS } from "@/lib/content/types";

export default function ActivitiesPreview() {
    const { language } = useLanguage();
    const { activities } = useContent();
    const t = homeTranslations[language].activities;
    // Chỉ các bài được ghim ở trang quản trị (đã sắp xếp mới nhất trước).
    const activityList = activities[language].filter((item) => item.pinned).slice(0, PIN_LIMITS.activities);

    return (
        <section className="bg-white">
            <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                <SectionHeading title={t.title} subtitle={t.subtitle} />

                <div className="mt-10 xl:hidden">
                    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {activityList.map((activity, index) => (
                            <div
                                key={activity.id}
                                className="w-full shrink-0 snap-center"
                            >
                                <ActivityCard
                                    index={index}
                                    slug={activity.slug}
                                    title={activity.title}
                                    description={activity.description}
                                    image={activity.image}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-14 hidden gap-8 xl:grid xl:grid-cols-4">
                    {activityList.map((activity, index) => (
                        <ActivityCard
                            index={index}
                            key={activity.id}
                            slug={activity.slug}
                            title={activity.title}
                            description={activity.description}
                            image={activity.image}
                        />
                    ))}
                </div>

                <div className="mt-10 text-center sm:mt-12">
                    <Link
                        href="/activities"
                        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-6 py-2.5 text-sm font-semibold text-red-700 transition hover:border-red-700 hover:bg-red-700 hover:text-white"
                    >
                        {t.viewMore} →
                    </Link>
                </div>
            </div>
        </section>
    );
}