// Phục vụ ảnh / video admin đã tải lên (lưu ở storage/uploads).
// Hỗ trợ Range request để tua được video.
import { createReadStream, promises as fs } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { UPLOADS_DIR } from "@/lib/content/store";
import { MEDIA_TYPES } from "@/lib/admin/uploads";

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
    const segments = (await params).path;
    if (segments.some((s) => !/^[a-zA-Z0-9._-]+$/.test(s) || s.startsWith("."))) {
        return new Response("Not found", { status: 404 });
    }

    const filePath = path.resolve(UPLOADS_DIR, ...segments);
    const type = MEDIA_TYPES[path.extname(filePath).toLowerCase()];
    if (!filePath.startsWith(UPLOADS_DIR + path.sep) || !type) {
        return new Response("Not found", { status: 404 });
    }

    let size: number;
    try {
        const stat = await fs.stat(filePath);
        if (!stat.isFile()) throw new Error();
        size = stat.size;
    } catch {
        return new Response("Not found", { status: 404 });
    }

    const headers: Record<string, string> = {
        "Content-Type": type.mime,
        "Accept-Ranges": "bytes",
        // Tên file là UUID ngẫu nhiên nên nội dung không bao giờ đổi.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
    };

    const range = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
    if (range) {
        let start = range[1] ? Number(range[1]) : NaN;
        let end = range[2] ? Number(range[2]) : size - 1;
        if (Number.isNaN(start)) {
            // "bytes=-500": 500 byte cuối
            start = Math.max(0, size - end);
            end = size - 1;
        }
        end = Math.min(end, size - 1);
        if (start > end || start >= size) {
            return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
        }
        const stream = Readable.toWeb(createReadStream(filePath, { start, end })) as ReadableStream;
        return new Response(stream, {
            status: 206,
            headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
        });
    }

    const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream;
    return new Response(stream, { headers: { ...headers, "Content-Length": String(size) } });
}
