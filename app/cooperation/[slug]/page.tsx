"use client";

import Image from "next/image";
import DetailLayout, { useDetailItem } from "@/components/ui/detail-layout";
import { useContent } from "@/context/content-context";

const labels = {
    en: { back: "Back to Cooperation", overview: "Partnership Overview", name: "Partner Name" },
    vi: { back: "Quay lại Hợp tác", overview: "Tổng quan đối tác", name: "Tên đối tác" },
};

export default function CooperationDetailPage() {
    const { partners } = useContent();
    const { item: partner, language } = useDetailItem(partners);
    const t = labels[language];

    const media = partner.logo ? (
        <div className="relative h-28 w-56 rounded-2xl bg-white shadow-sm">
            <Image src={partner.logo} alt={partner.name} fill sizes="224px" className="object-contain p-4" />
        </div>
    ) : null;

    return (
        <DetailLayout
            back={{ href: "/cooperation", label: t.back }}
            media={media}
            title={partner.name}
            intro={partner.fullDescription}
            content={partner.content}
            overview={{ title: t.overview, rows: [{ label: t.name, value: partner.name }] }}
            summary={partner.description}
        />
    );
}
