// Tạo bài / sản phẩm mới từ form admin (multipart/form-data).
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentAdmin, isSameOrigin } from "@/lib/admin/auth";
import { UploadError, deleteUpload, saveUpload } from "@/lib/admin/uploads";
import { getUsedSlugs, isSection, updateStored } from "@/lib/content/store";
import type { LocalizedText, ResearchStatus, Section, StoredItem } from "@/lib/content/types";

// Mục nào cần trường nào (định dạng cố định của từng mục).
const RULES: Record<Section, { image: "required" | "optional" | "none"; video: boolean; category: boolean; dateTime: boolean; status: boolean }> = {
    products: { image: "required", video: true, category: false, dateTime: false, status: false },
    activities: { image: "required", video: false, category: false, dateTime: true, status: false },
    research: { image: "none", video: false, category: true, dateTime: false, status: true },
    partners: { image: "optional", video: false, category: false, dateTime: false, status: false },
};

const LIMITS = { title: 200, description: 600, fullDescription: 5000, content: 20000, category: 80, dateTime: 80 };
const STATUSES: ResearchStatus[] = ["published", "under_review", "ongoing"];

class FormError extends Error {}

function text(form: FormData, name: string, max: number): string {
    const value = form.get(name);
    const str = typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
    if (str.length > max) throw new FormError(`Trường "${name}" dài quá ${max} ký tự.`);
    return str;
}

// Mỗi đoạn văn cách nhau bởi một dòng trống.
function paragraphs(value: string): string[] {
    return value.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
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

function slugify(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)
        .replace(/-+$/g, "");
}

function file(form: FormData, name: string): File | null {
    const value = form.get(name);
    return value instanceof File && value.size > 0 ? value : null;
}

export async function POST(req: Request) {
    if (!isSameOrigin(req)) {
        return NextResponse.json({ message: "Yêu cầu không hợp lệ." }, { status: 403 });
    }
    const admin = await getCurrentAdmin();
    if (!admin) {
        return NextResponse.json({ message: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." }, { status: 401 });
    }

    const saved: string[] = [];
    try {
        const form = await req.formData();
        const section = String(form.get("section") ?? "");
        if (!isSection(section)) throw new FormError("Mục không hợp lệ.");
        const rule = RULES[section];

        const vi = readLang(form, "vi", section);
        const enRaw = readLang(form, "en", section);

        const required: (keyof LocalizedText)[] = ["title", "description", "fullDescription"];
        if (rule.category) required.push("category");
        if (rule.dateTime) required.push("dateTime");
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

        const imageFile = file(form, "image");
        const videoFile = file(form, "video");
        if (rule.image === "required" && !imageFile) throw new FormError("Vui lòng chọn ảnh đại diện.");

        let image: string | undefined;
        let video: string | undefined;
        if (imageFile && rule.image !== "none") {
            image = await saveUpload(imageFile, "image", section);
            saved.push(image);
        }
        if (videoFile && rule.video) {
            video = await saveUpload(videoFile, "video", section);
            saved.push(video);
        }

        const used = await getUsedSlugs(section);
        const baseSlug = slugify(vi.title!) || `${section}-${crypto.randomBytes(3).toString("hex")}`;
        let slug = baseSlug;
        for (let n = 2; used.has(slug); n++) slug = `${baseSlug}-${n}`;

        const item: StoredItem = {
            id: crypto.randomUUID(),
            slug,
            createdAt: new Date().toISOString(),
            createdBy: admin.username,
            vi: vi as LocalizedText,
            en,
            ...(image && { image }),
            ...(video && { video }),
            ...(status && { status }),
        };

        await updateStored((data) => {
            data[section].push(item);
        });
        revalidatePath("/", "layout");

        const base = section === "partners" ? "cooperation" : section;
        return NextResponse.json({ ok: true, url: `/${base}/${slug}` });
    } catch (err) {
        await Promise.all(saved.map(deleteUpload));
        if (err instanceof FormError || err instanceof UploadError) {
            return NextResponse.json({ message: err.message }, { status: 400 });
        }
        console.error("Admin create item failed:", err);
        return NextResponse.json({ message: "Lỗi máy chủ, không lưu được. Vui lòng thử lại." }, { status: 500 });
    }
}
