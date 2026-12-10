"use client";

import { FaGlobe } from "react-icons/fa";
import { useLanguage } from "@/context/language-context";
import { languageLabels } from "@/data/translations/common";
import { LOCALES, isLocale } from "@/lib/i18n/locales";
import { useTr } from "@/lib/i18n/use-tr";

// Ô chọn ngôn ngữ (tên mỗi ngôn ngữ viết bằng chính ngôn ngữ đó).
export default function LanguageSelect({ onChange, className = "" }: { onChange?: () => void; className?: string }) {
    const { locale, setLocale } = useLanguage();
    const tr = useTr();

    return (
        <label className={`relative inline-flex items-center ${className}`}>
            <span className="sr-only">{tr(languageLabels).choose}</span>
            <FaGlobe aria-hidden className="pointer-events-none absolute start-2.5 text-sm text-gray-500" />
            <select
                value={locale}
                onChange={(e) => {
                    if (isLocale(e.target.value)) setLocale(e.target.value);
                    onChange?.();
                }}
                className="h-9 cursor-pointer appearance-none rounded-md border border-gray-200 bg-white ps-8 pe-7 text-sm font-medium text-gray-700 transition hover:border-red-300 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
            >
                {LOCALES.map((l) => (
                    <option key={l.code} value={l.code}>
                        {l.label}
                    </option>
                ))}
            </select>
            <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="pointer-events-none absolute end-2 h-4 w-4 text-gray-400">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
            </svg>
        </label>
    );
}
