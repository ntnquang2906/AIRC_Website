"use client";

import DetailLayout, { useDetailItem } from "@/components/ui/detail-layout";
import { useContent } from "@/context/content-context";
import { researchDetailLabels } from "@/data/translations/common";
import { useTr } from "@/lib/i18n/use-tr";
import { researchStatusLabels } from "@/data/translations/research";


export default function ResearchDetailPage() {
    const { researchProjects } = useContent();
    const tr = useTr();
const { item: research } = useDetailItem(researchProjects);
    const t = tr(researchDetailLabels);
    const status = tr(researchStatusLabels)[research.status];

    return (
        <DetailLayout
            back={{ href: "/research", label: t.back }}
            badges={
                <>
                    <span className="rounded-full bg-red-700 px-3 py-1 text-xs font-semibold text-white sm:px-4 sm:py-1.5 sm:text-sm">
                        {research.category}
                    </span>
                    <span className="text-xs font-medium text-gray-600 sm:text-sm">{status}</span>
                </>
            }
            title={research.title}
            intro={research.fullDescription}
            content={research.content}
            overview={{
                title: t.overview,
                rows: [
                    { label: t.name, value: research.title },
                    { label: t.category, value: research.category },
                    { label: t.status, value: status },
                ],
            }}
            summary={research.description}
        />
    );
}
