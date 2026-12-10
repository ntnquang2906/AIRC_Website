import { NextResponse } from "next/server";
import { isMachineLocale } from "@/lib/i18n/locales";
import { HASH_PATTERN } from "@/lib/i18n/text";
import { ensureTranslated, getCache, getRegistry, translationEnabled } from "@/lib/i18n/server/translator";

const MAX_HASHES = 5000;

// Trình duyệt gửi mã băm các đoạn chữ đang hiện trên trang; trả về bản dịch đã có,
// và đưa các đoạn chưa dịch vào hàng đợi (pending: trình duyệt hỏi lại sau ít giây).
// Chỉ dịch chữ có thật trên website nên không ai dùng được API này để dịch nội dung khác.
export async function POST(req: Request) {
    let body: { locale?: unknown; hashes?: unknown };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ message: "Yêu cầu không hợp lệ." }, { status: 400 });
    }
    const { locale, hashes } = body;
    if (
        !isMachineLocale(locale) ||
        !Array.isArray(hashes) ||
        hashes.length > MAX_HASHES ||
        !hashes.every((h) => typeof h === "string" && HASH_PATTERN.test(h))
    ) {
        return NextResponse.json({ message: "Yêu cầu không hợp lệ." }, { status: 400 });
    }

    const [registry, cache] = await Promise.all([getRegistry(), getCache(locale)]);
    const done: Record<string, string> = {};
    const pending: string[] = [];
    for (const h of new Set(hashes as string[])) {
        if (cache[h] !== undefined) done[h] = cache[h];
        else if (registry.has(h)) pending.push(h);
    }

    if (pending.length && translationEnabled()) await ensureTranslated(locale, pending, registry, "high");
    return NextResponse.json({ done, pending: translationEnabled() ? pending : [] });
}
