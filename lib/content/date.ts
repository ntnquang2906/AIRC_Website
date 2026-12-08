// Ngày của bài: "YYYY-MM-DD" (admin nhập), hoặc "YYYY-MM" / "YYYY" (bài có sẵn chỉ biết tháng / năm).
import type { Language } from "./types";

export const DATE_PATTERN = /^\d{4}(-\d{2}(-\d{2})?)?$/;

export function yearOf(date?: string): number | undefined {
    return date && DATE_PATTERN.test(date) ? Number(date.slice(0, 4)) : undefined;
}

/** Sắp xếp mới nhất lên đầu; bài không có ngày xuống cuối. So sánh chuỗi là đủ với định dạng trên. */
export function compareDateDesc(a?: string, b?: string): number {
    if (!a || !b) return a ? -1 : b ? 1 : 0;
    return a < b ? 1 : a > b ? -1 : 0;
}

/** Hiển thị ngày theo ngôn ngữ, vd. "20/11/2025", "Tháng 9/2025", "Năm 2025". */
export function formatDate(date: string | undefined, lang: Language): string {
    if (!date || !DATE_PATTERN.test(date)) return "";
    const [y, m, d] = date.split("-").map(Number);
    if (lang === "vi") {
        if (d) return `Ngày ${d}/${m}/${y}`;
        if (m) return `Tháng ${m}/${y}`;
        return `Năm ${y}`;
    }
    const month = m ? new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-GB", { month: "long", timeZone: "UTC" }) : "";
    if (d) return `${d} ${month} ${y}`;
    if (m) return `${month} ${y}`;
    return String(y);
}

/** Ngày cho ô chọn ngày của form (cần đủ YYYY-MM-DD): ngày chỉ có tháng / năm thì lấy ngày 01. */
export function toDateInput(date?: string): string {
    if (!date || !DATE_PATTERN.test(date)) return "";
    const [y, m = "01", d = "01"] = date.split("-");
    return `${y}-${m}-${d}`;
}
