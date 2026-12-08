"use client";

import { useLanguage } from "@/context/language-context";
import { researchStatusLabels } from "@/data/translations/research";
import type { ResearchStatus } from "@/lib/content/types";
import CardShell from "./card-shell";

type ResearchCardProps = {
    index?: number;
    slug?: string;
    title: string;
    description: string;
    category: string;
    status: ResearchStatus;
};

export default function ResearchCard({ index, slug, title, description, category, status }: ResearchCardProps) {
    const { language } = useLanguage();

    return (
        <CardShell href={slug && `/research/${slug}`} index={index} className="min-h-[220px] p-5 sm:min-h-[240px] sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3 sm:mb-5">
                <span className="rounded-full bg-red-800 px-3 py-1 text-[11px] font-semibold text-white sm:text-xs">
                    {category}
                </span>

                <span className="shrink-0 text-xs text-gray-500 sm:text-sm">{researchStatusLabels[language][status]}</span>
            </div>

            <h3 className="text-lg font-medium leading-snug text-gray-900 transition-colors duration-300 group-hover:text-red-800 sm:text-xl">
                {title}
            </h3>

            <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600 sm:mt-4">{description}</p>
        </CardShell>
    );
}
