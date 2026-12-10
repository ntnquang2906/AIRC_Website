// Các ngôn ngữ của website. Tiếng Việt và tiếng Anh do người viết;
// các ngôn ngữ còn lại được dịch máy (từ bản tiếng Anh) rồi lưu lại.
// Muốn thêm ngôn ngữ: thêm một dòng vào LOCALES (flag: mã quốc gia của lá cờ, thêm cờ đó vào components/layout/language-select.tsx).
export const LOCALES = [
    { code: "vi", flag: "VN", label: "Tiếng Việt", english: "Vietnamese" },
    { code: "en", flag: "GB", label: "English", english: "English" },
    { code: "zh", flag: "CN", label: "中文", english: "Simplified Chinese" },
    { code: "ja", flag: "JP", label: "日本語", english: "Japanese" },
    { code: "ko", flag: "KR", label: "한국어", english: "Korean" },
    { code: "fr", flag: "FR", label: "Français", english: "French" },
    { code: "de", flag: "DE", label: "Deutsch", english: "German" },
    { code: "es", flag: "ES", label: "Español", english: "Spanish" },
    { code: "pt", flag: "PT", label: "Português", english: "Portuguese" },
    { code: "ru", flag: "RU", label: "Русский", english: "Russian" },
    { code: "it", flag: "IT", label: "Italiano", english: "Italian" },
    { code: "ar", flag: "SA", label: "العربية", english: "Arabic", rtl: true },
    { code: "hi", flag: "IN", label: "हिन्दी", english: "Hindi" },
    { code: "th", flag: "TH", label: "ไทย", english: "Thai" },
    { code: "id", flag: "ID", label: "Bahasa Indonesia", english: "Indonesian" },
    { code: "ms", flag: "MY", label: "Bahasa Melayu", english: "Malay" },
    { code: "fil", flag: "PH", label: "Filipino", english: "Filipino (Tagalog)" },
    { code: "lo", flag: "LA", label: "ລາວ", english: "Lao" },
    { code: "km", flag: "KH", label: "ខ្មែរ", english: "Khmer" },
    { code: "my", flag: "MM", label: "မြန်မာ", english: "Burmese (Myanmar)" },
    { code: "zh-TW", flag: "TW", label: "繁體中文", english: "Traditional Chinese (Taiwan)" },
    { code: "tr", flag: "TR", label: "Türkçe", english: "Turkish" },
    { code: "nl", flag: "NL", label: "Nederlands", english: "Dutch" },
    { code: "pl", flag: "PL", label: "Polski", english: "Polish" },
    { code: "uk", flag: "UA", label: "Українська", english: "Ukrainian" },
    { code: "bn", flag: "BD", label: "বাংলা", english: "Bengali" },
    { code: "he", flag: "IL", label: "עברית", english: "Hebrew", rtl: true },
    { code: "fa", flag: "IR", label: "فارسی", english: "Persian (Farsi)", rtl: true },
    { code: "sv", flag: "SE", label: "Svenska", english: "Swedish" },
    { code: "cs", flag: "CZ", label: "Čeština", english: "Czech" },
    { code: "ro", flag: "RO", label: "Română", english: "Romanian" },
] as const satisfies readonly { code: string; flag: string; label: string; english: string; rtl?: boolean }[];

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

/** Thứ tự trong ô chọn ngôn ngữ: tiếng Việt, tiếng Anh ở đầu; còn lại theo bảng chữ cái (tên tiếng Anh). */
export const LOCALES_SORTED = [
    ...LOCALES.filter((l) => l.code === "vi" || l.code === "en"),
    ...LOCALES.filter((l) => l.code !== "vi" && l.code !== "en").sort((a, b) => a.english.localeCompare(b.english)),
];
