// Dùng chung cho trình duyệt và máy chủ: tìm các đoạn chữ cần dịch trong một object
// và thay chúng bằng bản dịch. Mỗi đoạn chữ được nhận diện bằng mã băm của chính nó.

// Các trường không phải chữ hiển thị (đường dẫn, ảnh, ngày, mã...) thì giữ nguyên.
const SKIP_KEYS = new Set(["id", "slug", "date", "pinned", "image", "gallery", "video", "logo", "status", "url", "href", "src"]);

const NOT_TEXT = /^(https?:\/\/|mailto:|tel:|\/|#)|^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;

/** Có cần dịch đoạn chữ này không (có chữ cái, không phải đường dẫn / email). */
export function isTranslatable(text: string): boolean {
    const s = text.trim();
    return s.length > 0 && /\p{L}/u.test(s) && !NOT_TEXT.test(s);
}

/** Mã băm ngắn, ổn định của một đoạn chữ (cyrb53), giống nhau ở trình duyệt và máy chủ. */
export function hashText(text: string): string {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) {
        const ch = text.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export const HASH_PATTERN = /^[0-9a-z]{1,12}$/;

/** Thay từng đoạn chữ cần dịch trong value bằng map(chữ); các trường khác giữ nguyên. */
export function mapText<T>(value: T, map: (text: string) => string): T {
    if (typeof value === "string") return (isTranslatable(value) ? map(value) : value) as T;
    if (Array.isArray(value)) return value.map((v) => mapText(v, map)) as T;
    if (value && typeof value === "object") {
        const out: Record<string, unknown> = {};
        for (const [key, v] of Object.entries(value)) out[key] = SKIP_KEYS.has(key) ? v : mapText(v, map);
        return out as T;
    }
    return value;
}

/** Gom mọi đoạn chữ cần dịch trong value vào out. */
export function collectText(value: unknown, out: Set<string>): void {
    mapText(value, (text) => {
        out.add(text);
        return text;
    });
}
