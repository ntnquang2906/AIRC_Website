"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import type { Language } from "@/lib/content/types";

type LanguageContextType = {
    language: Language;
    setLanguage: (lang: Language) => void;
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

function getSnapshot(): Language {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "vi";
}

function getServerSnapshot(): Language {
    return "vi";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const language = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    const setLanguage = useCallback((lang: Language) => {
        localStorage.setItem(STORAGE_KEY, lang);
        listeners.forEach((notify) => notify());
    }, []);

    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }

    return context;
}
