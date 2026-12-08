// Chỉ chạy phía server: kiểm tra chung cho mọi API ghi dữ liệu của trang quản trị.
import { NextResponse } from "next/server";
import { getCurrentAdmin, isSameOrigin } from "@/lib/admin/auth";
import { FormError } from "@/lib/admin/item-form";
import { UploadError, deleteUpload } from "@/lib/admin/uploads";

export function jsonError(message: string, status: number) {
    return NextResponse.json({ message }, { status });
}

/** Trả về tên admin, hoặc response lỗi nếu request không hợp lệ / chưa đăng nhập. */
export async function requireAdmin(req: Request): Promise<{ username: string } | NextResponse> {
    if (!isSameOrigin(req)) return jsonError("Yêu cầu không hợp lệ.", 403);
    const admin = await getCurrentAdmin();
    if (!admin) return jsonError("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.", 401);
    return admin;
}

/** Lỗi khi lưu: xoá các file vừa tải lên, trả thông báo dễ hiểu cho admin. */
export async function handleSaveError(err: unknown, label: string) {
    const saved = (err as { saved?: string[] }).saved ?? [];
    await Promise.all(saved.map(deleteUpload));
    if (err instanceof FormError || err instanceof UploadError) return jsonError(err.message, 400);
    console.error(`${label} failed:`, err);
    return jsonError("Lỗi máy chủ, không lưu được. Vui lòng thử lại.", 500);
}

export function publicUrl(section: string, slug: string) {
    return `/${section === "partners" ? "cooperation" : section}/${slug}`;
}
