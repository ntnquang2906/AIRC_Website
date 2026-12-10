"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import type { Language } from "@/lib/content/types";
import { isLocale, localeInfo, type Locale } from "@/lib/i18n/locales";

type LanguageContextType = {
    /** Ngôn ngữ người xem đã chọn (một trong 20 ngôn ngữ). */
    locale: Locale;
    setLocale: (locale: Locale) => void;
    /** Ngôn ngữ gốc của dữ liệu: "vi" nếu chọn tiếng Việt, còn lại là "en" (bản gốc để dịch máy). */
    language: Language;
};

const STORAGE_KEY = "airc-language";
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Ngôn ngữ lưu trong localStorage; mặc định tiếng Việt.
// Dùng useSyncExternalStore để đọc localStorage đúng cách (không nháy, đồng bộ giữa các tab).
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
    listeners.add(callback);
    window.addEventListener("storage", callback);
    return () => {
        listeners.delete(callback);
        window.removeEventListener("storage", callback);
    };
}

function getSnapshot(): Locale {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return isLocale(saved) ? saved : "vi";
    } catch {
        return "vi";
    }
}

function getServerSnapshot(): Locale {
    return "vi";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    const setLocale = useCallback((next: Locale) => {
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // trình duyệt chặn lưu: vẫn đổi được trong lần xem này
        }
        listeners.forEach((notify) => notify());
    }, []);

    useEffect(() => {
        document.documentElement.lang = locale;
        // Tiếng Ả Rập viết từ phải sang trái.
        document.documentElement.dir = "rtl" in localeInfo(locale) ? "rtl" : "ltr";
    }, [locale]);

    const language: Language = locale === "vi" ? "vi" : "en";

    return <LanguageContext.Provider value={{ locale, setLocale, language }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }

    return context;
}
