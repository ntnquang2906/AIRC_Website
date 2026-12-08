// Tạo bài mới từ form admin (multipart/form-data).
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { handleSaveError, jsonError, publicUrl, requireAdmin } from "@/lib/admin/guard";
import { applyMedia, parseText } from "@/lib/admin/item-form";
import { getUsedSlugs, isSection, updateStored } from "@/lib/content/store";
import type { StoredItem } from "@/lib/content/types";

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

export async function POST(req: Request) {
    const admin = await requireAdmin(req);
    if (admin instanceof NextResponse) return admin;

    try {
        const form = await req.formData();
        const section = String(form.get("section") ?? "");
        if (!isSection(section)) return jsonError("Mục không hợp lệ.", 400);

        const { vi, en, date, links, status } = parseText(form, section);
        const { image, video, gallery } = await applyMedia(form, section, {});

        // Đường dẫn tạo từ tiêu đề tiếng Việt, không trùng bài khác.
        const used = await getUsedSlugs(section);
        const baseSlug = slugify(vi.title) || `${section}-${crypto.randomBytes(3).toString("hex")}`;
        let slug = baseSlug;
        for (let n = 2; used.has(slug); n++) slug = `${baseSlug}-${n}`;

        const item: StoredItem = {
            id: crypto.randomUUID(),
            slug,
            createdAt: new Date().toISOString(),
            createdBy: admin.username,
            vi,
            en,
            date,
            ...(image && { image }),
            ...(video && { video }),
            ...(gallery && { gallery }),
            ...(links && { links }),
            ...(status && { status }),
        };

        await updateStored((data) => {
            data.items[section].push(item);
        });
        revalidatePath("/", "layout");
        return NextResponse.json({ ok: true, url: publicUrl(section, slug) });
    } catch (err) {
        return handleSaveError(err, "Admin create item");
    }
}
