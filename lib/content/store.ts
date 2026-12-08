// Chỉ chạy phía server. Lưu nội dung admin đăng lên vào thư mục storage/
// (ngoài public/ vì Next.js không phục vụ file thêm vào public/ sau khi build).
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

import { products } from "@/data/products";
import { activities } from "@/data/activities";
import { researchProjects } from "@/data/research";
import { partners } from "@/data/partners";
import {
    SECTIONS,
    type Activity,
    type Language,
    type Localized,
    type Partner,
    type Product,
    type ResearchProject,
    type Section,
    type SiteContent,
    type StoredContent,
    type StoredItem,
} from "./types";

export const STORAGE_DIR = path.resolve(process.cwd(), process.env.AIRC_STORAGE_DIR ?? "storage");
export const UPLOADS_DIR = path.join(STORAGE_DIR, "uploads");
const CONTENT_FILE = path.join(STORAGE_DIR, "content.json");

const EMPTY: StoredContent = { products: [], activities: [], research: [], partners: [] };

// ---------- đọc / ghi file JSON ----------

let cache: { mtimeMs: number; data: StoredContent } | null = null;

export async function readStored(): Promise<StoredContent> {
    try {
        const stat = await fs.stat(CONTENT_FILE);
        if (cache && cache.mtimeMs === stat.mtimeMs) return cache.data;
        const raw = JSON.parse(await fs.readFile(CONTENT_FILE, "utf8")) as Partial<StoredContent>;
        const data = { ...EMPTY, ...raw } as StoredContent;
        cache = { mtimeMs: stat.mtimeMs, data };
        return data;
    } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "ENOENT") return EMPTY;
        throw err;
    }
}

// Ghi tuần tự (tránh hai request ghi đè lên nhau) và ghi nguyên tử (file tạm + rename).
let writeQueue: Promise<unknown> = Promise.resolve();

export function updateStored(mutate: (data: StoredContent) => StoredContent | void): Promise<StoredContent> {
    const run = async () => {
        const current = structuredClone(await readStored());
        const next = mutate(current) ?? current;
        await fs.mkdir(STORAGE_DIR, { recursive: true });
        const tmp = `${CONTENT_FILE}.${crypto.randomUUID()}.tmp`;
        await fs.writeFile(tmp, JSON.stringify(next, null, 2), "utf8");
        await fs.rename(tmp, CONTENT_FILE);
        cache = null;
        return next;
    };
    const result = writeQueue.then(run, run);
    writeQueue = result.catch(() => undefined);
    return result;
}

// ---------- chuyển bản ghi admin sang định dạng của từng mục ----------

function toProduct(item: StoredItem, lang: Language): Product {
    const t = item[lang];
    return {
        id: item.id,
        slug: item.slug,
        title: t.title,
        description: t.description,
        fullDescription: t.fullDescription,
        content: t.content,
        image: item.image ?? "",
        video: item.video,
    };
}

function toActivity(item: StoredItem, lang: Language): Activity {
    const t = item[lang];
    return {
        id: item.id,
        slug: item.slug,
        title: t.title,
        description: t.description,
        fullDescription: t.fullDescription,
        content: t.content,
        dateTime: t.dateTime ?? "",
        image: item.image,
    };
}

function toResearch(item: StoredItem, lang: Language): ResearchProject {
    const t = item[lang];
    return {
        id: item.id,
        slug: item.slug,
        category: t.category ?? "",
        status: item.status ?? "ongoing",
        title: t.title,
        description: t.description,
        fullDescription: t.fullDescription,
        content: t.content,
    };
}

function toPartner(item: StoredItem, lang: Language): Partner {
    const t = item[lang];
    return {
        id: item.id,
        slug: item.slug,
        name: t.title,
        description: t.description,
        fullDescription: t.fullDescription,
        content: t.content,
        logo: item.image,
    };
}

function merge<T>(
    base: Localized<T>,
    stored: StoredItem[],
    convert: (item: StoredItem, lang: Language) => T,
    position: "start" | "end",
): Localized<T> {
    // Bản ghi mới nhất đứng trước.
    const newestFirst = [...stored].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const build = (lang: Language) => {
        const added = (position === "end" ? [...newestFirst].reverse() : newestFirst).map((i) => convert(i, lang));
        return position === "start" ? [...added, ...base[lang]] : [...base[lang], ...added];
    };
    return { vi: build("vi"), en: build("en") };
}

// Toàn bộ nội dung website = dữ liệu trong code + dữ liệu admin đăng lên.
// Sản phẩm mới nối vào cuối (giữ nguyên 4 sản phẩm chọn sẵn ở trang chủ);
// hoạt động, nghiên cứu, đối tác mới lên đầu danh sách.
export async function getSiteContent(): Promise<SiteContent> {
    const stored = await readStored();
    return {
        products: merge(products, stored.products, toProduct, "end"),
        activities: merge(activities, stored.activities, toActivity, "start"),
        researchProjects: merge(researchProjects, stored.research, toResearch, "start"),
        partners: merge(partners, stored.partners, toPartner, "start"),
    };
}

// Các slug đang dùng của một mục (cả dữ liệu trong code lẫn dữ liệu admin), để tạo slug không trùng.
export async function getUsedSlugs(section: Section): Promise<Set<string>> {
    const stored = await readStored();
    const base: Localized<{ slug: string }> = {
        products,
        activities,
        research: researchProjects,
        partners,
    }[section];
    return new Set([...base.vi, ...base.en, ...stored[section]].map((i) => i.slug));
}

export function isSection(value: string): value is Section {
    return (SECTIONS as readonly string[]).includes(value);
}
