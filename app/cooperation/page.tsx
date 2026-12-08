"use client";

import PageHeader from "@/components/ui/page-header";
import YearGroupedList from "@/components/ui/year-grouped-list";
import PartnerCard from "@/components/cards/partner-card";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { cooperationPageTranslations } from "@/data/translations/cooperation";

export default function CooperationPage() {
    const { language } = useLanguage();
    const { partners } = useContent();
    const t = cooperationPageTranslations[language];

    return (
        <div className="bg-white">
            <PageHeader title={t.pageTitle} description={t.pageDescription} />

            <section className="bg-white">
                <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                    <YearGroupedList
                        items={partners[language]}
                        gridClassName="sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                        renderItem={(partner, index) => (
                            <PartnerCard
                                index={index}
                                slug={partner.slug}
                                name={partner.name}
                                description={partner.description}
                                logo={partner.logo}
                            />
                        )}
                    />
                </div>
            </section>
        </div>
    );
}
