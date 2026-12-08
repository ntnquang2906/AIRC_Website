"use client";

import PageHeader from "@/components/ui/page-header";
import SectionHeading from "@/components/ui/section-heading";
import ResearchCard from "@/components/cards/research-card";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { researchPageTranslations } from "@/data/translations/research";

export default function ResearchPage() {
    const { language } = useLanguage();
    const { researchProjects } = useContent();
    const t = researchPageTranslations[language];
    const researchList = researchProjects[language];

    return (
        <div className="bg-white">

            <PageHeader title={t.pageTitle} description={t.pageDescription} />

            <section className="bg-white">
                <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                    <SectionHeading
                        title={t.sectionTitle}
                        subtitle={t.sectionSubtitle}
                    />

                    <div className="mt-10 lg:hidden">
                        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {researchList.map((project, index) => (
                                <div
                                    key={project.id}
                                    className="w-full shrink-0 snap-center"
                                >
                                    <ResearchCard
                                        index={index}
                                        slug={project.slug}
                                        title={project.title}
                                        description={project.description}
                                        category={project.category}
                                        status={project.status}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-14 hidden gap-8 lg:grid lg:grid-cols-3">
                        {researchList.map((project, index) => (
                            <ResearchCard
                                index={index}
                                key={project.id}
                                slug={project.slug}
                                title={project.title}
                                description={project.description}
                                category={project.category}
                                status={project.status}
                            />
                        ))}
                    </div>
                </div>
            </section>

        </div>
    );
}