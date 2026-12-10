"use client";

import { useEffect, useId, useRef, useState, type ComponentType, type SVGAttributes } from "react";
import { BD, CN, CZ, DE, ES, FR, GB, ID, IL, IN, IR, IT, JP, KH, KR, LA, MM, MY, NL, PH, PL, PT, RO, RU, SA, SE, TH, TR, TW, UA, VN } from "country-flag-icons/react/3x2";
import { useLanguage } from "@/context/language-context";
import { languageLabels } from "@/data/translations/common";
import { LOCALES_SORTED, localeInfo, type Locale } from "@/lib/i18n/locales";
import { useTr } from "@/lib/i18n/use-tr";

// Cờ SVG đóng gói sẵn (cờ emoji không hiện trên Windows). Thêm ngôn ngữ mới thì thêm cờ vào đây.
const FLAGS: Record<string, ComponentType<SVGAttributes<SVGElement>>> = {
    BD, CN, CZ, DE, ES, FR, GB, ID, IL, IN, IR, IT, JP, KH, KR, LA, MM, MY, NL, PH, PL, PT, RO, RU, SA, SE, TH, TR, TW, UA, VN,
};

function Flag({ code }: { code: Locale }) {
    const Svg = FLAGS[localeInfo(code).flag];
    return Svg ? <Svg aria-hidden className="h-3.5 w-5 shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" /> : null;
}

// Ô chọn ngôn ngữ có cờ: tiếng Việt, tiếng Anh ở đầu, còn lại theo bảng chữ cái.
/** align: danh sách mở ra canh theo mép phải (end, trên thanh menu) hay mép trái (start, trong menu điện thoại). */
export default function LanguageSelect({
    onChange,
    className = "",
    align = "end",
}: {
    onChange?: () => void;
    className?: string;
    align?: "start" | "end";
}) {
    const { locale, setLocale } = useLanguage();
    const tr = useTr();
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const listId = useId();
    const current = localeInfo(locale);

    // Bấm ra ngoài hoặc nhấn Esc thì đóng.
    useEffect(() => {
        if (!open) return;
        const onPointer = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("pointerdown", onPointer);
        document.addEventListener("keydown", onKey);
        // Mở ra thì đưa ngôn ngữ đang chọn vào tầm nhìn và focus vào đó.
        listRef.current?.querySelector<HTMLButtonElement>("[aria-selected='true'] button")?.focus({ preventScroll: false });
        return () => {
            document.removeEventListener("pointerdown", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const choose = (code: Locale) => {
        setLocale(code);
        setOpen(false);
        onChange?.();
    };

    // Mũi tên lên / xuống để di chuyển trong danh sách.
    const onListKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        const items = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
        const i = items.indexOf(document.activeElement as HTMLButtonElement);
        items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
    };

    return (
        <div ref={rootRef} className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listId}
                aria-label={tr(languageLabels).choose}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-2.5 text-sm font-medium text-gray-700 transition hover:border-red-300 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
            >
                <Flag code={locale} />
                <span className="max-w-[9rem] truncate">{current.label}</span>
                <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className={`h-4 w-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}>
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
            </button>

            {open && (
                <ul
                    ref={listRef}
                    id={listId}
                    role="listbox"
                    aria-label={tr(languageLabels).choose}
                    onKeyDown={onListKey}
                    className={`absolute ${align === "end" ? "end-0" : "start-0"} z-50 mt-2 max-h-[min(24rem,70vh)] w-64 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 shadow-xl`}
                >
                    {LOCALES_SORTED.map((l, i) => {
                        const english = l.english.replace(/ \(.*\)$/, "");
                        return (
                        <li key={l.code} role="option" aria-selected={l.code === locale} className={i === 2 ? "mt-1 border-t border-gray-100 pt-1" : ""}>
                            <button
                                type="button"
                                lang={l.code}
                                onClick={() => choose(l.code)}
                                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm transition focus:outline-none ${
                                    l.code === locale ? "bg-red-50 font-semibold text-red-700" : "text-gray-700 hover:bg-gray-50 focus:bg-gray-50"
                                }`}
                            >
                                <Flag code={l.code} />
                                <span className="min-w-0 flex-1 truncate">{l.label}</span>
                                {english !== l.label && (
                                    <span lang="en" className="shrink-0 text-xs font-normal text-gray-400">
                                        {english}
                                    </span>
                                )}
                            </button>
                        </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
