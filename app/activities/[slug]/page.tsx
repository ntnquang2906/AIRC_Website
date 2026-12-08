"use client";

import DetailLayout, { useDetailItem } from "@/components/ui/detail-layout";
import ExtraLinks from "@/components/ui/extra-links";
import ImageCarousel from "@/components/ui/image-carousel";
import { useContent } from "@/context/content-context";

const labels = {
    en: { back: "Back to Activities", overview: "Activity Overview", name: "Activity Name", dateTime: "Date and Time" },
    vi: { back: "Quay lại Hoạt động", overview: "Tổng quan hoạt động", name: "Tên hoạt động", dateTime: "Ngày và thời gian" },
};

export default function ActivityDetailPage() {
    const { activities } = useContent();
    const { item: activity, language } = useDetailItem(activities);
    const t = labels[language];

    // Ảnh sự kiện (ảnh trên thẻ) đứng đầu, sau đó là các ảnh phụ.
    const images = [...new Set([activity.image, ...(activity.gallery ?? [])].filter((src): src is string => Boolean(src)))];

    return (
        <DetailLayout
            back={{ href: "/activities", label: t.back }}
            media={images.length ? <ImageCarousel images={images} alt={activity.title} /> : null}
            title={activity.title}
            intro={activity.fullDescription}
            content={activity.content}
            overview={{
                title: t.overview,
                rows: [
                    { label: t.name, value: activity.title },
                    { label: t.dateTime, value: activity.dateTime },
                ],
            }}
            summary={activity.description}
            extra={activity.links?.length ? <ExtraLinks links={activity.links} /> : null}
        />
    );
}
