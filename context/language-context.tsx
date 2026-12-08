"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Language = "en" | "vi";

type LanguageContextType = {
    language: Language;
    setLanguage: (lang: Language) => void;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    // Mặc định tiếng Việt để khách lần đầu không thấy trang nháy từ tiếng Anh sang tiếng Việt.
    const [language, setLanguage] = useState<Language>("vi");

    useEffect(() => {
        const savedLanguage = localStorage.getItem("airc-language") as Language | null;

        if (savedLanguage === "en" || savedLanguage === "vi") {
            setLanguage(savedLanguage);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem("airc-language", language);
        document.documentElement.lang = language;
    }, [language]);

    return (
        <LanguageContext.Provider value={{ language, setLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }

    return context;
}
