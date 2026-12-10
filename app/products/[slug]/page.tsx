"use client";

import Image from "next/image";
import DetailLayout, { mediaFrameClass, useDetailItem } from "@/components/ui/detail-layout";
import { useContent } from "@/context/content-context";
import { productDetailLabels } from "@/data/translations/common";
import { useTr } from "@/lib/i18n/use-tr";


export default function ProductDetailPage() {
    const { products } = useContent();
    const tr = useTr();
const { item: product } = useDetailItem(products);
    const t = tr(productDetailLabels);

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
