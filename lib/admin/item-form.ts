// Chỉ chạy phía server: đọc và kiểm tra form thêm / sửa bài của trang quản trị.
import { saveUpload } from "@/lib/admin/uploads";
import { DATE_PATTERN } from "@/lib/content/date";
import { LINKS_MAX, type ExtraLink } from "@/lib/content/links";
import type { LocalizedText, ResearchStatus, Section } from "@/lib/content/types";

// Mục nào cần trường nào (định dạng cố định của từng mục).
export const RULES: Record<
    Section,
    { image: "required" | "optional" | "none"; video: boolean; gallery: boolean; links: boolean; category: boolean; dateTime: boolean; status: boolean }
> = {
    products: { image: "required", video: true, gallery: false, links: false, category: false, dateTime: false, status: false },
    activities: { image: "required", video: false, gallery: true, links: true, category: false, dateTime: true, status: false },
    research: { image: "none", video: false, gallery: false, links: false, category: true, dateTime: false, status: true },
    partners: { image: "optional", video: false, gallery: false, links: false, category: false, dateTime: false, status: false },
};

/** Số ảnh phụ tối đa của một bài. */
export const GALLERY_MAX = 30;

const LIMITS = { title: 200, description: 600, fullDescription: 5000, content: 20000, category: 80, dateTime: 80 };
const STATUSES: ResearchStatus[] = ["published", "under_review", "ongoing"];

export class FormError extends Error {}

function text(form: FormData, name: string, max: number): string {
    const value = form.get(name);
    const str = typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
    if (str.length > max) throw new FormError(`Trường "${name}" dài quá ${max} ký tự.`);
    return str;
}

// Mỗi đoạn văn cách nhau bởi một dòng trống.
function paragraphs(value: string): string[] {
    return value
        .split(/\n\s*\n/)
        .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
        .filter(Boolean);
}

function readLang(form: FormData, lang: "vi" | "en", section: Section): Partial<LocalizedText> {
    const rule = RULES[section];
    const content = text(form, `${lang}_content`, LIMITS.content);
    return {
        title: text(form, `${lang}_title`, LIMITS.title),
        description: text(form, `${lang}_description`, LIMITS.description),
        fullDescription: text(form, `${lang}_fullDescription`, LIMITS.fullDescription),
        content: content ? paragraphs(content) : [],
        ...(rule.category && { category: text(form, `${lang}_category`, LIMITS.category) }),
        ...(rule.dateTime && { dateTime: text(form, `${lang}_dateTime`, LIMITS.dateTime) }),
    };
}

// Ngày (bắt buộc, YYYY-MM-DD từ ô chọn ngày): dùng để sắp xếp bài mới nhất lên đầu và nhóm theo năm.
function parseDate(form: FormData): string {
    const raw = String(form.get("date") ?? "").trim();
    if (!raw) throw new FormError("Vui lòng chọn ngày tháng năm.");
    const [y, m, d] = raw.split("-").map(Number);
    const valid =
        DATE_PATTERN.test(raw) && raw.length === 10 && y >= 1990 && y <= 2100 &&
        new Date(Date.UTC(y, m - 1, d)).getUTCDate() === d;
    if (!valid) throw new FormError("Ngày tháng năm không hợp lệ.");
    return raw;
}

// Liên kết thêm: mỗi dòng "Tên | URL" hoặc chỉ "URL" (http/https).
function parseLinks(form: FormData): ExtraLink[] | undefined {
    const lines = String(form.get("links") ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length > LINKS_MAX) throw new FormError(`Mỗi bài có tối đa ${LINKS_MAX} liên kết.`);
    const links = lines.map((line): ExtraLink => {
        const cut = line.lastIndexOf("|");
        const label = cut >= 0 ? line.slice(0, cut).trim().slice(0, 200) : "";
        const url = (cut >= 0 ? line.slice(cut + 1) : line).trim();
        let ok = false;
        try {
            ok = ["http:", "https:"].includes(new URL(url).protocol) && url.length <= 2000;
        } catch {
            /* không phải URL */
        }
        if (!ok) throw new FormError(`Liên kết không hợp lệ: "${line.slice(0, 80)}" (cần bắt đầu bằng https://).`);
        return label ? { label, url } : { url };
    });
    return links.length ? links : undefined;
}

// Phần chữ (hai ngôn ngữ), ngày, liên kết thêm và trạng thái nghiên cứu.
export function parseText(
    form: FormData,
    section: Section,
): { vi: LocalizedText; en: LocalizedText; date: string; links?: ExtraLink[]; status?: ResearchStatus } {
    const rule = RULES[section];
    const vi = readLang(form, "vi", section);
    const enRaw = readLang(form, "en", section);

    const required: (keyof LocalizedText)[] = ["title", "description", "fullDescription"];
    if (rule.category) required.push("category");
    for (const key of required) {
        if (!vi[key]) throw new FormError("Vui lòng điền đủ các trường bắt buộc (*) của bản tiếng Việt.");
    }
    if (!vi.content?.length) throw new FormError("Vui lòng nhập nội dung chi tiết (tiếng Việt).");

    // Bản tiếng Anh: trường nào để trống thì dùng bản tiếng Việt.
    const en: LocalizedText = {
        title: enRaw.title || vi.title!,
        description: enRaw.description || vi.description!,
        fullDescription: enRaw.fullDescription || vi.fullDescription!,
        content: enRaw.content?.length ? enRaw.content : vi.content!,
        ...(rule.category && { category: enRaw.category || vi.category }),
        ...(rule.dateTime && { dateTime: enRaw.dateTime || vi.dateTime }),
    };

    let status: ResearchStatus | undefined;
    if (rule.status) {
        const value = String(form.get("status") ?? "");
        if (!STATUSES.includes(value as ResearchStatus)) throw new FormError("Vui lòng chọn trạng thái nghiên cứu.");
        status = value as ResearchStatus;
    }

    return { vi: vi as LocalizedText, en, date: parseDate(form), links: rule.links ? parseLinks(form) : undefined, status };
}

function file(form: FormData, name: string): File | null {
    const value = form.get(name);
    return value instanceof File && value.size > 0 ? value : null;
}

/**
 * Thứ tự ảnh phụ do form gửi ("gallery_order", JSON): mỗi phần tử là URL một ảnh hiện có (giữ lại)
 * hoặc "new:<n>" = file thứ n trong "gallery_new". Ảnh hiện có không nằm trong danh sách thì bị xoá.
 * Chỉ chấp nhận URL vốn thuộc bài này (không cho trỏ tới file khác trên máy chủ).
 */
function galleryOrder(form: FormData, current: string[], newCount: number): (string | number)[] {
    const raw = form.get("gallery_order");
    if (raw === null) return [...current, ...Array.from({ length: newCount }, (_, i) => i)];
    let list: unknown;
    try {
        list = JSON.parse(String(raw));
    } catch {
        throw new FormError("Danh sách ảnh phụ không hợp lệ.");
    }
    if (!Array.isArray(list)) throw new FormError("Danh sách ảnh phụ không hợp lệ.");
    const allowed = new Set(current);
    const seen = new Set<string>();
    const order: (string | number)[] = [];
    for (const entry of list) {
        if (typeof entry !== "string" || seen.has(entry)) continue;
        seen.add(entry);
        const match = /^new:(\d+)$/.exec(entry);
        if (match) {
            const index = Number(match[1]);
            if (index < newCount) order.push(index);
        } else if (allowed.has(entry)) {
            order.push(entry);
        }
    }
    return order;
}

/**
 * Ảnh / video: có file mới thì thay, "<tên>_action=remove" thì xoá, còn lại giữ nguyên.
 * Trả về media mới, các file vừa lưu (để dọn nếu lỗi) và các file cũ không còn dùng (để xoá khi lưu xong).
 */
export async function applyMedia(
    form: FormData,
    section: Section,
    current: { image?: string; video?: string; gallery?: string[] },
): Promise<{ image?: string; video?: string; gallery?: string[]; saved: string[]; obsolete: string[] }> {
    const rule = RULES[section];
    const saved: string[] = [];
    const obsolete: string[] = [];
    let { image, video } = current;
    let gallery: string[] | undefined;

    try {
        if (rule.image !== "none") {
            const newImage = file(form, "image");
            if (newImage) {
                const url = await saveUpload(newImage, "image", section);
                saved.push(url);
                if (image) obsolete.push(image);
                image = url;
            } else if (form.get("image_action") === "remove" && image) {
                obsolete.push(image);
                image = undefined;
            }
            if (rule.image === "required" && !image) throw new FormError("Mục này bắt buộc phải có ảnh.");
        }

        if (rule.video) {
            const newVideo = file(form, "video");
            if (newVideo) {
                const url = await saveUpload(newVideo, "video", section);
                saved.push(url);
                if (video) obsolete.push(video);
                video = url;
            } else if (form.get("video_action") === "remove" && video) {
                obsolete.push(video);
                video = undefined;
            }
        }

        if (rule.gallery) {
            const before = current.gallery ?? [];
            const files = form.getAll("gallery_new").filter((v): v is File => v instanceof File && v.size > 0);
            const order = galleryOrder(form, before, files.length);
            if (order.length > GALLERY_MAX) throw new FormError(`Mỗi bài có tối đa ${GALLERY_MAX} ảnh phụ.`);
            // Chỉ lưu những file mới thực sự được dùng.
            const uploaded = new Map<number, string>();
            for (const entry of order) {
                if (typeof entry !== "number") continue;
                const url = await saveUpload(files[entry], "image", section);
                saved.push(url);
                uploaded.set(entry, url);
            }
            gallery = order.map((entry) => (typeof entry === "number" ? uploaded.get(entry)! : entry));
            obsolete.push(...before.filter((url) => !gallery!.includes(url)));
        }
    } catch (err) {
        (err as Error & { saved?: string[] }).saved = saved;
        throw err;
    }

    return { image, video, gallery: gallery?.length ? gallery : undefined, saved, obsolete };
}
