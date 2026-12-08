"use client";

import PageHeader from "@/components/ui/page-header";
import SectionHeading from "@/components/ui/section-heading";
import YearGroupedList from "@/components/ui/year-grouped-list";
import ResearchCard from "@/components/cards/research-card";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { researchPageTranslations } from "@/data/translations/research";

export default function ResearchPage() {
    const { language } = useLanguage();
    const { researchProjects } = useContent();
    const t = researchPageTranslations[language];

    return (
        <div className="bg-white">
            <PageHeader title={t.pageTitle} description={t.pageDescription} />

            <section className="bg-white">
                <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                    <SectionHeading title={t.sectionTitle} subtitle={t.sectionSubtitle} />

                    <div className="mt-12 md:mt-14">
                        <YearGroupedList
                            items={researchProjects[language]}
                            gridClassName="md:grid-cols-2 lg:grid-cols-3"
                            renderItem={(project, index) => (
                                <ResearchCard
                                    index={index}
                                    slug={project.slug}
                                    title={project.title}
                                    description={project.description}
                                    category={project.category}
                                    status={project.status}
                                />
                            )}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}
