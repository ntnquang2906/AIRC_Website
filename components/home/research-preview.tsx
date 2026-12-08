"use client";

import Link from "next/link";
import SectionHeading from "@/components/ui/section-heading";
import ResearchCard from "@/components/cards/research-card";
import { useContent } from "@/context/content-context";
import { useLanguage } from "@/context/language-context";
import { homeTranslations } from "@/data/translations/home";
import { PIN_LIMITS } from "@/lib/content/types";

export default function ResearchPreview() {
    const { language } = useLanguage();
    const { researchProjects } = useContent();
    const t = homeTranslations[language].research;
    // Chỉ các bài được ghim ở trang quản trị (đã sắp xếp mới nhất trước).
    const researchList = researchProjects[language].filter((item) => item.pinned).slice(0, PIN_LIMITS.research);

    return (
        <section className="bg-[#fff8f8]">
            <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                <SectionHeading title={t.title} subtitle={t.subtitle} />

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

                <div className="mt-10 text-center sm:mt-12">
                    <Link
                        href="/research"
                        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-6 py-2.5 text-sm font-semibold text-red-700 transition hover:border-red-700 hover:bg-red-700 hover:text-white"
                    >
                        {t.viewMore} →
                    </Link>
                </div>
            </div>
        </section>
    );
}