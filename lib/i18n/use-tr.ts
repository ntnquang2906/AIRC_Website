"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useLanguage } from "@/context/language-context";
import { getVersion, lookup, request, subscribe, waitingCount } from "./client-store";
import { hashText, mapText } from "./text";

/**
 * Chọn chữ theo ngôn ngữ đang xem: tr({ vi, en }).
 * Tiếng Việt / tiếng Anh lấy thẳng; ngôn ngữ khác lấy bản dịch máy của bản tiếng Anh
 * (chưa có bản dịch thì tạm hiện tiếng Anh, có rồi tự cập nhật).
 */
export function useTr() {
    const { locale } = useLanguage();
    const version = useSyncExternalStore(subscribe, getVersion, () => 0);
    const missing = useRef(new Set<string>());

    // Sau mỗi lần vẽ: xin bản dịch cho các đoạn chữ còn thiếu.
    useEffect(() => {
        if (locale === "vi" || locale === "en" || !missing.current.size) return;
        request(locale, missing.current);
        missing.current = new Set();
    });

    return useCallback(
        <V extends { vi: unknown; en: unknown }>(value: V): V["vi"] | V["en"] => {
            if (locale === "vi" || locale === "en") return value[locale];
            return mapText(value.en, (text) => {
                const hash = hashText(text);
                const translated = lookup(locale, hash);
                if (translated === undefined) missing.current.add(hash);
                return translated ?? text;
            });
        },
        // version: vẽ lại khi có bản dịch mới
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [locale, version],
    );
}

/** Số đoạn chữ trên trang đang chờ dịch (để hiện "Đang dịch…"). */
export function useTranslating(): number {
    const { locale } = useLanguage();
    useSyncExternalStore(subscribe, getVersion, () => 0);
    return locale === "vi" || locale === "en" ? 0 : waitingCount(locale);
}
