"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "@/context/language-context";
import { mediaFrameClass } from "./detail-layout";

const AUTOPLAY_MS = 5000;
/** Nhiều ảnh hơn số này thì bỏ dãy chấm (chỉ giữ bộ đếm "n / tổng"). */
const MAX_DOTS = 12;

const labels = {
    en: { next: "Next image", prev: "Previous image", goTo: "Go to image", of: "of" },
    vi: { next: "Ảnh tiếp theo", prev: "Ảnh trước", goTo: "Xem ảnh", of: "/" },
};

type ImageCarouselProps = {
    images: string[];
    alt: string;
    /** Lớp của khung (mặc định: khung media của trang chi tiết) */
    className?: string;
    sizes?: string;
    /** Chỉ chạy ảnh: ẩn bộ đếm, chấm, mũi tên, thanh thời gian (vẫn tự đổi ảnh và bấm để sang ảnh kế) */
    bare?: boolean;
};

// Khung ảnh trượt: bấm vào ảnh để sang ảnh kế, tự đổi ảnh sau 5 giây.
// Chỉ có một ảnh thì hiện như ảnh tĩnh. Chỉ tải ảnh đang hiện và hai ảnh kề bên (danh sách dài vẫn nhẹ).
export default function ImageCarousel({
    images,
    alt,
    className = mediaFrameClass,
    sizes = "(min-width: 1024px) 1024px, 100vw",
    bare = false,
}: ImageCarouselProps) {
    const { language } = useLanguage();
    const t = labels[language];
    const [index, setIndex] = useState(0);
    const count = images.length;
    const current = count ? index % count : 0;

    // Mỗi lần đổi ảnh (tự động hay do người xem bấm) thì đếm lại 5 giây từ đầu.
    useEffect(() => {
        if (count < 2) return;
        const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
        return () => window.clearTimeout(timer);
    }, [current, count]);

    if (!count) return null;

    if (count === 1) {
        return (
            <div className={className}>
                <Image src={images[0]} alt={alt} fill priority sizes={sizes} className="object-cover" />
            </div>
        );
    }

    const go = (next: number) => setIndex((next + count) % count);

    return (
        <div className={`${className} group bg-gray-900`} role="group" aria-roledescription="carousel" aria-label={alt}>
            {images.map((src, i) => {
                // Ảnh trước / sau vẫn gắn vào trang để hiệu ứng mờ dần mượt và ảnh kế được tải sẵn.
                const near = i === current || i === (current + 1) % count || i === (current - 1 + count) % count;
                if (!near) return null;
                return (
                <div
                    key={src}
                    aria-hidden={i !== current}
                    className={`absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${i === current ? "opacity-100" : "opacity-0"}`}
                >
                    <Image
                        src={src}
                        alt={`${alt} (${i + 1}/${count})`}
                        fill
                        priority={i === 0}
                        sizes={sizes}
                        className="object-cover"
                    />
                </div>
                );
            })}

            {/* Bấm vào bất kỳ đâu trên ảnh để sang ảnh kế */}
            <button type="button" onClick={() => go(current + 1)} aria-label={t.next} className="absolute inset-0 z-10 cursor-pointer" />

            {!bare && (
                <>
            <ArrowButton side="left" label={t.prev} onClick={() => go(current - 1)} />
            <ArrowButton side="right" label={t.next} onClick={() => go(current + 1)} />

            <div className="absolute right-3 top-3 z-20 rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm sm:right-4 sm:top-4 sm:text-sm">
                {current + 1} {t.of} {count}
            </div>

            {count <= MAX_DOTS && (
            <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center gap-1.5 bg-gradient-to-t from-black/50 to-transparent pb-3 pt-8 sm:gap-2 sm:pb-4">
                {images.map((src, i) => (
                    <button
                        key={src}
                        type="button"
                        onClick={() => go(i)}
                        aria-label={`${t.goTo} ${i + 1}`}
                        aria-current={i === current}
                        className={`h-2 rounded-full transition-all duration-300 ${i === current ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80"}`}
                    />
                ))}
            </div>
            )}

            {/* Thanh đếm 5 giây: chạy lại mỗi khi đổi ảnh */}
            <div className="absolute inset-x-0 bottom-0 z-20 h-0.5 bg-white/15">
                <div key={current} className="carousel-progress h-full bg-red-500" style={{ animationDuration: `${AUTOPLAY_MS}ms` }} />
            </div>
                </>
            )}
        </div>
    );
}

function ArrowButton({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className={`absolute top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-lg font-bold text-gray-900 shadow-lg backdrop-blur transition hover:bg-white focus-visible:opacity-100 sm:h-12 sm:w-12 md:opacity-0 md:group-hover:opacity-100 ${side === "left" ? "left-3 sm:left-4" : "right-3 sm:right-4"}`}
        >
            {side === "left" ? "‹" : "›"}
        </button>
    );
}
