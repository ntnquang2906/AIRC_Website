import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentAdmin, isSameOrigin } from "@/lib/admin/auth";
import { deleteUpload } from "@/lib/admin/uploads";
import { isSection, updateStored } from "@/lib/content/store";
import type { StoredItem } from "@/lib/content/types";

export async function DELETE(req: Request, { params }: { params: Promise<{ section: string; id: string }> }) {
    if (!isSameOrigin(req)) {
        return NextResponse.json({ message: "Yêu cầu không hợp lệ." }, { status: 403 });
    }
    if (!(await getCurrentAdmin())) {
        return NextResponse.json({ message: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại." }, { status: 401 });
    }

    const { section, id } = await params;
    if (!isSection(section)) {
        return NextResponse.json({ message: "Mục không hợp lệ." }, { status: 400 });
    }

    let removed: StoredItem | undefined;
    await updateStored((data) => {
        removed = data[section].find((item) => item.id === id);
        data[section] = data[section].filter((item) => item.id !== id);
    });
    if (!removed) {
        return NextResponse.json({ message: "Không tìm thấy bài này (có thể đã bị xoá)." }, { status: 404 });
    }

    await Promise.all([deleteUpload(removed.image), deleteUpload(removed.video)]);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
}
