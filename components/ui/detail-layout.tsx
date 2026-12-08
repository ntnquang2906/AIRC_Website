"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useLanguage } from "@/context/language-context";
import type { Language, Localized } from "@/lib/content/types";

const sharedLabels = {
    en: { details: "Detailed Information", summary: "Summary" },
    vi: { details: "Thông tin chi tiết", summary: "Tóm tắt" },
};

// Lấy bài theo slug trên URL, theo ngôn ngữ đang chọn; không có thì trả về trang 404.
export function useDetailItem<T extends { slug: string }>(items: Localized<T>): { item: T; language: Language } {
    const { slug } = useParams<{ slug: string }>();
    const { language } = useLanguage();
    const item = items[language].find((entry) => entry.slug === slug);
    if (!item) notFound();
    return { item, language };
}

type DetailLayoutProps = {
    back: { href: string; label: string };
    /** Ảnh / video / logo ở đầu trang (nếu có) */
    media?: React.ReactNode;
    /** Nhãn nhỏ phía trên tiêu đề (vd. lĩnh vực, trạng thái nghiên cứu) */
    badges?: React.ReactNode;
    title: string;
    intro: string;
    content: string[];
    overview: { title: string; rows: { label: string; value: string }[] };
    /** Tóm tắt ngắn, luôn hiện ở cuối khung tổng quan */
    summary: string;
    /** Phần thêm dưới nội dung chi tiết (vd. liên kết thêm) */
    extra?: React.ReactNode;
};

// Bố cục chung của mọi trang chi tiết (sản phẩm, hoạt động, nghiên cứu, đối tác).
export default function DetailLayout({ back, media, badges, title, intro, content, overview, summary, extra }: DetailLayoutProps) {
    const { language } = useLanguage();
    const t = sharedLabels[language];
    const rows = [...overview.rows, { label: t.summary, value: summary }].filter((row) => row.value);

    return (
        <div className="bg-white">
            <section className="page-hero bg-red-50">
                <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                    <Link
                        href={back.href}
                        className="inline-block rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 sm:px-4 sm:py-2 sm:text-sm"
                    >
                        ← {back.label}
                    </Link>

                    {media && <div className="animate-fade-up mt-6 sm:mt-8">{media}</div>}

                    {badges && <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-3">{badges}</div>}

                    <h1 className="animate-fade-up mt-6 text-3xl font-bold tracking-tight text-gray-950 sm:mt-8 sm:text-4xl md:text-5xl">
                        {title}
                    </h1>

                    <p className="animate-fade-up mt-4 text-base leading-7 text-gray-600 [animation-delay:150ms] sm:mt-6 sm:text-lg sm:leading-8">
                        {intro}
                    </p>
                </div>
            </section>

            <section className="bg-white">
                <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 md:py-20">
                    <div className="grid gap-10 md:grid-cols-[1.3fr_0.7fr] md:items-start md:gap-12">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-950 sm:text-3xl">{t.details}</h2>
                            <div className="mt-6 space-y-5 text-base leading-7 text-gray-700 sm:mt-8 sm:text-lg sm:leading-8">
                                {content.map((paragraph, index) => (
                                    <p key={index}>{paragraph}</p>
                                ))}
                            </div>
                            {extra}
                        </div>

                        <aside className="rounded-2xl bg-red-50 p-5 sm:p-6 md:sticky md:top-24 md:p-8">
                            <h3 className="text-xl font-semibold text-gray-950 sm:text-2xl">{overview.title}</h3>
                            <dl className="mt-4 space-y-4 text-gray-700 sm:mt-6">
                                {rows.map((row) => (
                                    <div key={row.label}>
                                        <dt className="text-xs font-medium uppercase tracking-wide text-red-700 sm:text-sm">{row.label}</dt>
                                        <dd className="mt-1 text-base sm:text-lg">{row.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </aside>
                    </div>
                </div>
            </section>
        </div>
    );
}

// Khung media dùng chung: ảnh / video cao cố định, bo góc.
export const mediaFrameClass = "relative h-48 w-full overflow-hidden rounded-2xl sm:h-64 sm:rounded-3xl md:h-[420px]";
