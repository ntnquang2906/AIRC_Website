"use client";

import { Fragment } from "react";
import Reveal from "@/components/ui/reveal";
import { useLanguage } from "@/context/language-context";
import { yearOf } from "@/lib/content/date";

const otherLabel = { en: "Other", vi: "Khác" };

type YearGroupedListProps<T> = {
    items: T[];
    /** Lớp lưới của từng nhóm, vd. "sm:grid-cols-2 lg:grid-cols-3" */
    gridClassName: string;
    /** index: vị trí trong nhóm (để các thẻ xuất hiện lần lượt) */
    renderItem: (item: T, index: number) => React.ReactNode;
};

// Liệt kê toàn bộ bài (đã sắp xếp theo ngày, mới nhất trước), nhóm theo năm; bài không có năm nằm ở nhóm "Khác" cuối cùng.
// Trong cùng một năm giữ nguyên thứ tự (theo ngày). Nếu không bài nào có năm thì chỉ hiện một lưới.
export default function YearGroupedList<T extends { id: number | string; date?: string }>({
    items,
    gridClassName,
    renderItem,
}: YearGroupedListProps<T>) {
    const { language } = useLanguage();
    const grid = `grid grid-cols-1 gap-6 lg:gap-8 ${gridClassName}`;

    if (!items.some((item) => yearOf(item.date))) {
        return <div className={grid}>{items.map((item, i) => <Fragment key={item.id}>{renderItem(item, i)}</Fragment>)}</div>;
    }

    const groups = new Map<number | null, T[]>();
    for (const item of items) {
        const key = yearOf(item.date) ?? null;
        groups.set(key, [...(groups.get(key) ?? []), item]);
    }
    const keys = [...groups.keys()].sort((a, b) => (a === null ? 1 : b === null ? -1 : b - a));

    return (
        <div className="space-y-14 md:space-y-16">
            {keys.map((year) => (
                <section key={year ?? "other"} aria-label={year ? String(year) : otherLabel[language]}>
                    <Reveal variant="left" className="mb-6 flex items-center gap-4 md:mb-8">
                        <h3 className="text-3xl font-bold tracking-tight text-red-700 md:text-4xl">{year ?? otherLabel[language]}</h3>
                        <span className="h-px flex-1 bg-gradient-to-r from-red-200 to-transparent" />
                    </Reveal>
                    <div className={grid}>
                        {groups.get(year)!.map((item, i) => (
                            <Fragment key={item.id}>{renderItem(item, i)}</Fragment>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}

