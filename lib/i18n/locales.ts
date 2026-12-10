// Các ngôn ngữ của website. Tiếng Việt và tiếng Anh do người viết;
// các ngôn ngữ còn lại được dịch máy (từ bản tiếng Anh) rồi lưu lại.
// Muốn thêm ngôn ngữ: thêm một dòng vào LOCALES.
export const LOCALES = [
    { code: "vi", label: "Tiếng Việt", english: "Vietnamese" },
    { code: "en", label: "English", english: "English" },
    { code: "zh", label: "中文", english: "Simplified Chinese" },
    { code: "ja", label: "日本語", english: "Japanese" },
    { code: "ko", label: "한국어", english: "Korean" },
    { code: "fr", label: "Français", english: "French" },
    { code: "de", label: "Deutsch", english: "German" },
    { code: "es", label: "Español", english: "Spanish" },
    { code: "pt", label: "Português", english: "Portuguese" },
    { code: "ru", label: "Русский", english: "Russian" },
    { code: "it", label: "Italiano", english: "Italian" },
    { code: "ar", label: "العربية", english: "Arabic", rtl: true },
    { code: "hi", label: "हिन्दी", english: "Hindi" },
    { code: "th", label: "ไทย", english: "Thai" },
    { code: "id", label: "Bahasa Indonesia", english: "Indonesian" },
    { code: "ms", label: "Bahasa Melayu", english: "Malay" },
    { code: "fil", label: "Filipino", english: "Filipino (Tagalog)" },
    { code: "lo", label: "ລາວ", english: "Lao" },
    { code: "km", label: "ខ្មែរ", english: "Khmer" },
    { code: "my", label: "မြန်မာ", english: "Burmese (Myanmar)" },
] as const satisfies readonly { code: string; label: string; english: string; rtl?: boolean }[];

export type Locale = (typeof LOCALES)[number]["code"];

/** Ngôn ngữ dịch máy (không phải tiếng Việt / tiếng Anh). */
export type MachineLocale = Exclude<Locale, "vi" | "en">;

const CODES = new Set<string>(LOCALES.map((l) => l.code));

export function isLocale(value: unknown): value is Locale {
    return typeof value === "string" && CODES.has(value);
}

export function isMachineLocale(value: unknown): value is MachineLocale {
    return isLocale(value) && value !== "vi" && value !== "en";
}

export const MACHINE_LOCALES = LOCALES.map((l) => l.code).filter(isMachineLocale);

export function localeInfo(code: Locale) {
    return LOCALES.find((l) => l.code === code)!;
}
