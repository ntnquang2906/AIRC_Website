// Chỉ chạy phía server: kiểm tra và lưu file ảnh / video admin tải lên.
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { UPLOADS_DIR } from "@/lib/content/store";

export const MAX_IMAGE_MB = 10;
export const MAX_VIDEO_MB = 300;

export const MEDIA_TYPES: Record<string, { mime: string; kind: "image" | "video" }> = {
    ".jpg": { mime: "image/jpeg", kind: "image" },
    ".jpeg": { mime: "image/jpeg", kind: "image" },
    ".png": { mime: "image/png", kind: "image" },
    ".webp": { mime: "image/webp", kind: "image" },
    ".mp4": { mime: "video/mp4", kind: "video" },
    ".webm": { mime: "video/webm", kind: "video" },
};

// Kiểm tra vài byte đầu file để chắc đúng là ảnh / video, không chỉ dựa vào đuôi file.
function matchesSignature(ext: string, head: Buffer): boolean {
    const hex = head.subarray(0, 12).toString("hex");
    switch (ext) {
        case ".jpg":
        case ".jpeg":
            return hex.startsWith("ffd8ff");
        case ".png":
            return hex.startsWith("89504e470d0a1a0a");
        case ".webp":
            return head.subarray(0, 4).toString("ascii") === "RIFF" && head.subarray(8, 12).toString("ascii") === "WEBP";
        case ".mp4":
            return head.subarray(4, 8).toString("ascii") === "ftyp";
        case ".webm":
            return hex.startsWith("1a45dfa3");
        default:
            return false;
    }
}

export class UploadError extends Error {}

export async function saveUpload(file: File, kind: "image" | "video", folder: string): Promise<string> {
    const ext = path.extname(file.name).toLowerCase();
    const type = MEDIA_TYPES[ext];
    if (!type || type.kind !== kind) {
        throw new UploadError(
            kind === "image" ? "Ảnh phải là file JPG, PNG hoặc WEBP." : "Video phải là file MP4 hoặc WEBM.",
        );
    }
    const limitMb = kind === "image" ? MAX_IMAGE_MB : MAX_VIDEO_MB;
    if (file.size > limitMb * 1024 * 1024) {
        throw new UploadError(`${kind === "image" ? "Ảnh" : "Video"} vượt quá ${limitMb}MB.`);
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesSignature(ext, buffer)) {
        throw new UploadError(`File "${file.name}" không đúng định dạng ${ext}.`);
    }
    const dir = path.join(UPLOADS_DIR, folder);
    await fs.mkdir(dir, { recursive: true });
    const name = `${crypto.randomUUID()}${ext === ".jpeg" ? ".jpg" : ext}`;
    await fs.writeFile(path.join(dir, name), buffer);
    return `/uploads/${folder}/${name}`;
}

export async function deleteUpload(url: string | undefined) {
    if (!url?.startsWith("/uploads/")) return;
    const target = path.resolve(UPLOADS_DIR, url.slice("/uploads/".length));
    if (!target.startsWith(UPLOADS_DIR + path.sep)) return;
    await fs.rm(target, { force: true });
}
