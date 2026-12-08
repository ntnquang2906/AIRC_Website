"use client";

import PageHeader from "@/components/ui/page-header";
import SectionHeading from "@/components/ui/section-heading";
import YearGroupedList from "@/components/ui/year-grouped-list";
import ActivityCard from "@/components/cards/activity-card";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { activitiesPageTranslations } from "@/data/translations/activities";

export default function ActivitiesPage() {
    const { language } = useLanguage();
    const { activities } = useContent();
    const t = activitiesPageTranslations[language];

    return (
        <div className="bg-white">
            <PageHeader title={t.pageTitle} description={t.pageDescription} />

            <section className="bg-white">
                <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                    <SectionHeading title={t.sectionTitle} />

                    <div className="mt-12 md:mt-14">
                        <YearGroupedList
                            items={activities[language]}
                            gridClassName="sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                            renderItem={(activity, index) => (
                                <ActivityCard
                                    index={index}
                                    slug={activity.slug}
                                    title={activity.title}
                                    description={activity.description}
                                    image={activity.image}
                                />
                            )}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}
