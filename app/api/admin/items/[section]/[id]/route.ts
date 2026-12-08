// Sửa / ẩn / xoá / khôi phục một bài.
// id là UUID với bài admin đăng, hoặc "builtin:<slug>" với bài có sẵn trong code.
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { handleSaveError, jsonError, publicUrl, requireAdmin } from "@/lib/admin/guard";
import { applyMedia, parseText } from "@/lib/admin/item-form";
import { deleteUpload } from "@/lib/admin/uploads";
import { buildEntries, getBuiltinItem, isSection, readStored, updateStored } from "@/lib/content/store";
import { BUILTIN_PREFIX, PIN_LIMITS, type Section, type StoredContent, type StoredItem } from "@/lib/content/types";

type Params = { params: Promise<{ section: string; id: string }> };

type Target =
    | { kind: "builtin"; section: Section; slug: string; original: StoredItem }
    | { kind: "custom"; section: Section; id: string };

async function resolveTarget({ params }: Params): Promise<Target | NextResponse> {
    const { section, id: rawId } = await params;
    const id = decodeURIComponent(rawId);
    if (!isSection(section)) return jsonError("Mục không hợp lệ.", 400);
    if (id.startsWith(BUILTIN_PREFIX)) {
        const slug = id.slice(BUILTIN_PREFIX.length);
        const original = getBuiltinItem(section, slug);
        if (!original) return jsonError("Không tìm thấy bài này.", 404);
        return { kind: "builtin", section, slug, original };
    }
    return { kind: "custom", section, id };
}

// Bản hiện tại của bài (đã áp dụng chỉnh sửa nếu có).
function currentItem(target: Target, data: StoredContent): StoredItem | undefined {
    return target.kind === "builtin"
        ? (data.overrides[target.section][target.slug] ?? target.original)
        : data.items[target.section].find((i) => i.id === target.id);
}

function mediaOf(item: StoredItem | undefined): string[] {
    return [item?.image, item?.video, ...(item?.gallery ?? [])].filter((v): v is string => Boolean(v));
}

/** Sửa nội dung (multipart/form-data, cùng các trường như form thêm mới). */
export async function PUT(req: Request, ctx: Params) {
    const admin = await requireAdmin(req);
    if (admin instanceof NextResponse) return admin;
    const target = await resolveTarget(ctx);
    if (target instanceof NextResponse) return target;

    try {
        const form = await req.formData();
        const current = currentItem(target, await readStored());
        if (!current) return jsonError("Không tìm thấy bài này (có thể đã bị xoá).", 404);

        const { vi, en, date, links, status } = parseText(form, target.section);
        const { image, video, gallery, obsolete } = await applyMedia(form, target.section, current);

        // Giữ nguyên id, slug (đường dẫn), ngày tạo; chỉ thay nội dung và media.
        const updated: StoredItem = {
            id: current.id,
            slug: current.slug,
            createdAt: current.createdAt,
            createdBy: current.createdBy,
            updatedAt: new Date().toISOString(),
            updatedBy: admin.username,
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
            if (target.kind === "builtin") {
                data.overrides[target.section][target.slug] = updated;
            } else {
                data.items[target.section] = data.items[target.section].map((i) => (i.id === target.id ? updated : i));
            }
        });
        // File cũ bị thay / xoá (chỉ xoá file admin tải lên, không đụng ảnh gốc trong public/).
        await Promise.all(obsolete.map(deleteUpload));
        revalidatePath("/", "layout");
        return NextResponse.json({ ok: true, url: publicUrl(target.section, current.slug) });
    } catch (err) {
        return handleSaveError(err, "Admin update item");
    }
}

/**
 * Bài admin đăng: xoá hẳn (kèm ảnh / video).
 * Bài có sẵn trong code: chỉ ẩn khỏi website (có thể hiện lại).
 */
export async function DELETE(req: Request, ctx: Params) {
    const admin = await requireAdmin(req);
    if (admin instanceof NextResponse) return admin;
    const target = await resolveTarget(ctx);
    if (target instanceof NextResponse) return target;

    if (target.kind === "builtin") {
        await updateStored((data) => {
            const hidden = new Set(data.hidden[target.section]).add(target.slug);
            data.hidden[target.section] = [...hidden];
            // Ẩn thì bỏ ghim, để khi hiện lại không vượt quá số bài ghim tối đa.
            if (PIN_LIMITS[target.section] !== undefined) data.pins[target.section][`${BUILTIN_PREFIX}${target.slug}`] = false;
        });
    } else {
        let removed: StoredItem | undefined;
        await updateStored((data) => {
            removed = data.items[target.section].find((i) => i.id === target.id);
            data.items[target.section] = data.items[target.section].filter((i) => i.id !== target.id);
            delete data.pins[target.section][target.id];
        });
        if (!removed) return jsonError("Không tìm thấy bài này (có thể đã bị xoá).", 404);
        await Promise.all(mediaOf(removed).map(deleteUpload));
    }

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
}

/**
 * { action: "pin" | "unpin" }: ghim / bỏ ghim lên trang chủ (mọi bài, trong giới hạn PIN_LIMITS).
 * Bài có sẵn: { action: "show" } hiện lại; { action: "reset" } bỏ mọi chỉnh sửa, về bản gốc.
 */
export async function PATCH(req: Request, ctx: Params) {
    const admin = await requireAdmin(req);
    if (admin instanceof NextResponse) return admin;
    const target = await resolveTarget(ctx);
    if (target instanceof NextResponse) return target;

    const { action } = (await req.json().catch(() => ({}))) as { action?: string };

    if (action === "pin" || action === "unpin") {
        const limit = PIN_LIMITS[target.section];
        if (limit === undefined) return jsonError("Mục này không có chức năng ghim.", 400);
        const id = target.kind === "builtin" ? `${BUILTIN_PREFIX}${target.slug}` : target.id;
        let error: string | null = null;
        await updateStored((data) => {
            const entries = buildEntries(target.section, data);
            const entry = entries.find((e) => e.item.id === id);
            if (!entry) {
                error = "Không tìm thấy bài này (có thể đã bị xoá).";
                return;
            }
            if (action === "pin" && !entry.pinned) {
                const count = entries.filter((e) => e.pinned && !e.hidden).length;
                if (count >= limit) {
                    error = `Trang chủ chỉ hiện tối đa ${limit} bài của mục này. Hãy bỏ ghim một bài khác trước.`;
                    return;
                }
            }
            data.pins[target.section][id] = action === "pin";
        });
        if (error) return jsonError(error, 409);
        revalidatePath("/", "layout");
        return NextResponse.json({ ok: true });
    }

    if (target.kind !== "builtin") return jsonError("Thao tác này chỉ dùng cho bài có sẵn.", 400);
    if (action !== "show" && action !== "reset") return jsonError("Thao tác không hợp lệ.", 400);

    let dropped: StoredItem | undefined;
    await updateStored((data) => {
        if (action === "show") {
            data.hidden[target.section] = data.hidden[target.section].filter((s) => s !== target.slug);
        } else {
            dropped = data.overrides[target.section][target.slug];
            delete data.overrides[target.section][target.slug];
        }
    });
    // Về bản gốc: xoá ảnh / video đã tải lên cho bản sửa.
    if (dropped) await Promise.all(mediaOf(dropped).map(deleteUpload));

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
}
