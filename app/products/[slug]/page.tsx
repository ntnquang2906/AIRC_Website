"use client";

import Image from "next/image";
import DetailLayout, { mediaFrameClass, useDetailItem } from "@/components/ui/detail-layout";
import { useContent } from "@/context/content-context";

const labels = {
    en: { back: "Back to Products", overview: "Product Overview", name: "Product Name" },
    vi: { back: "Quay lại Sản phẩm", overview: "Tổng quan sản phẩm", name: "Tên sản phẩm" },
};

export default function ProductDetailPage() {
    const { products } = useContent();
    const { item: product, language } = useDetailItem(products);
    const t = labels[language];

    // Có video thì phát video (ảnh làm poster), không thì hiện ảnh.
    const media = product.video ? (
        <video className={`${mediaFrameClass} bg-black object-cover`} controls playsInline preload="metadata" poster={product.image}>
            <source src={product.video} type="video/mp4" />
        </video>
    ) : product.image ? (
        <div className={mediaFrameClass}>
            <Image src={product.image} alt={product.title} fill priority sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
        </div>
    ) : null;

    return (
        <DetailLayout
            back={{ href: "/products", label: t.back }}
            media={media}
            title={product.title}
            intro={product.fullDescription}
            content={product.content}
            overview={{ title: t.overview, rows: [{ label: t.name, value: product.title }] }}
            summary={product.description}
        />
    );
}
