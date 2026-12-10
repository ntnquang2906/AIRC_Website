"use client";

import Image from "next/image";
import DetailLayout, { useDetailItem } from "@/components/ui/detail-layout";
import { useContent } from "@/context/content-context";
import { partnerDetailLabels } from "@/data/translations/common";
import { useTr } from "@/lib/i18n/use-tr";


export default function CooperationDetailPage() {
    const { partners } = useContent();
    const tr = useTr();
const { item: partner } = useDetailItem(partners);
    const t = tr(partnerDetailLabels);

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
