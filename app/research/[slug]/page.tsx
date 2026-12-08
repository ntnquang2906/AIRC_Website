"use client";

import DetailLayout, { useDetailItem } from "@/components/ui/detail-layout";
import { useContent } from "@/context/content-context";
import { researchStatusLabels } from "@/data/translations/research";

const labels = {
    en: { back: "Back to Research", overview: "Research Overview", name: "Research Title", category: "Category", status: "Status" },
    vi: { back: "Quay lại Nghiên cứu", overview: "Tổng quan nghiên cứu", name: "Tên nghiên cứu", category: "Chủ đề", status: "Tiến độ" },
};

export default function ResearchDetailPage() {
    const { researchProjects } = useContent();
    const { item: research, language } = useDetailItem(researchProjects);
    const t = labels[language];
    const status = researchStatusLabels[language][research.status];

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
