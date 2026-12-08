"use client";

import { createContext, useContext } from "react";
import type { SiteContent } from "@/lib/content/types";

const ContentContext = createContext<SiteContent | null>(null);

export function ContentProvider({ value, children }: { value: SiteContent; children: React.ReactNode }) {
    return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

// Toàn bộ nội dung website (dữ liệu trong code + bài admin đăng lên).
export function useContent(): SiteContent {
    const context = useContext(ContentContext);
    if (!context) throw new Error("useContent must be used within a ContentProvider");
    return context;
}
