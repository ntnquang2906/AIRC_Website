// Chỉ chạy phía server. Lưu nội dung admin quản lý vào thư mục storage/
// (ngoài public/ vì Next.js không phục vụ file thêm vào public/ sau khi build).
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

import { products } from "@/data/products";
import { activities } from "@/data/activities";
import { researchProjects } from "@/data/research";
import { partners } from "@/data/partners";
import {
    BUILTIN_PREFIX,
    PIN_LIMITS,
    SECTIONS,
    type Activity,
    type AdminEntry,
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
import { compareDateDesc, formatDate } from "./date";

export const STORAGE_DIR = path.resolve(process.cwd(), process.env.AIRC_STORAGE_DIR ?? "storage");
export const UPLOADS_DIR = path.join(STORAGE_DIR, "uploads");
const CONTENT_FILE = path.join(STORAGE_DIR, "content.json");

const perSection = <T>(make: () => T) =>
    Object.fromEntries(SECTIONS.map((s) => [s, make()])) as Record<Section, T>;

const emptyContent = (): StoredContent => ({
    items: perSection(() => []),
    overrides: perSection(() => ({})),
    hidden: perSection(() => []),
    pins: perSection(() => ({})),
});

// Chuẩn hoá dữ liệu đọc từ file (kể cả định dạng cũ chỉ có danh sách bài theo mục).
function normalize(raw: unknown): StoredContent {
    const data = emptyContent();
    if (!raw || typeof raw !== "object") return data;
    const obj = raw as Record<string, unknown>;
    const items = (obj.items ?? obj) as Partial<Record<Section, StoredItem[]>>;
    const overrides = (obj.overrides ?? {}) as Partial<Record<Section, Record<string, StoredItem>>>;
    const hidden = (obj.hidden ?? {}) as Partial<Record<Section, string[]>>;
    const pins = (obj.pins ?? {}) as Partial<Record<Section, Record<string, boolean>>>;
    for (const s of SECTIONS) {
        if (Array.isArray(items[s])) data.items[s] = items[s]!;
        if (overrides[s] && typeof overrides[s] === "object") data.overrides[s] = overrides[s]!;
        if (Array.isArray(hidden[s])) data.hidden[s] = hidden[s]!;
        if (pins[s] && typeof pins[s] === "object") data.pins[s] = pins[s]!;
    }
    return data;
}

// ---------- đọc / ghi file JSON ----------

let cache: { mtimeMs: number; data: StoredContent } | null = null;

export async function readStored(): Promise<StoredContent> {
    try {
        const stat = await fs.stat(CONTENT_FILE);
        if (cache && cache.mtimeMs === stat.mtimeMs) return cache.data;
        const data = normalize(JSON.parse(await fs.readFile(CONTENT_FILE, "utf8")));
        cache = { mtimeMs: stat.mtimeMs, data };
        return data;
    } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "ENOENT") return emptyContent();
        throw err;
    }
}

// Ghi tuần tự (tránh hai request ghi đè lên nhau) và ghi nguyên tử (file tạm + rename).
let writeQueue: Promise<unknown> = Promise.resolve();

export function updateStored(mutate: (data: StoredContent) => void): Promise<StoredContent> {
    const run = async () => {
        const next = structuredClone(await readStored());
        mutate(next);
        await fs.mkdir(STORAGE_DIR, { recursive: true });
        const tmp = `${CONTENT_FILE}.${crypto.randomUUID()}.tmp`;
        await fs.writeFile(tmp, JSON.stringify(next, null, 2), "utf8");
        await fs.rename(tmp, CONTENT_FILE);
        cache = null;
        // Nội dung đổi: dịch lại phần chữ mới / đã sửa sang các ngôn ngữ khác (chạy nền, gom nhiều lần sửa liền nhau).
        void import("@/lib/i18n/server/translator").then((m) => m.scheduleWarm(30_000)).catch(() => undefined);
        return next;
    };
    const result = writeQueue.then(run, run);
    writeQueue = result.catch(() => undefined);
    return result;
}

// ---------- bài có sẵn trong code <-> định dạng bản ghi admin ----------

type AnyBuiltin = Product | Activity | ResearchProject | Partner;

const BUILTIN: Record<Section, Localized<AnyBuiltin>> = {
    products,
    activities,
    research: researchProjects,
    partners,
};

function textOf(entry: AnyBuiltin) {
    return {
        title: "name" in entry ? entry.name : entry.title,
        description: entry.description,
        fullDescription: entry.fullDescription,
        content: entry.content,
        ...("category" in entry && { category: entry.category }),
        ...("dateTime" in entry && { dateTime: entry.dateTime }),
    };
}

// Bài có sẵn trong code (bản gốc, chưa áp dụng chỉnh sửa) dưới dạng bản ghi admin.
export function getBuiltinItem(section: Section, slug: string): StoredItem | null {
    const vi = BUILTIN[section].vi.find((e) => e.slug === slug);
    if (!vi) return null;
    const en = BUILTIN[section].en.find((e) => e.slug === slug) ?? vi;
    return {
        id: `${BUILTIN_PREFIX}${slug}`,
        slug,
        createdAt: "",
        createdBy: "",
        vi: textOf(vi),
        en: textOf(en),
        ...(vi.date && { date: vi.date }),
        ...("image" in vi && vi.image && { image: vi.image }),
        ...("logo" in vi && vi.logo && { image: vi.logo }),
        ...("video" in vi && vi.video && { video: vi.video }),
        ...("gallery" in vi && vi.gallery?.length && { gallery: vi.gallery }),
        ...("links" in vi && vi.links?.length && { links: vi.links }),
        ...("status" in vi && { status: vi.status }),
    };
}

// ---------- bản ghi admin -> định dạng hiển thị của từng mục ----------

function toProduct(item: StoredItem, lang: Language): Product {
    const t = item[lang];
    return {
        id: item.id,
        slug: item.slug,
        date: item.date,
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
        date: item.date,
        title: t.title,
        description: t.description,
        fullDescription: t.fullDescription,
        content: t.content,
        // Ô "Thời gian" để trống thì hiện ngày của bài.
        dateTime: t.dateTime || formatDate(item.date, lang),
        image: item.image,
        gallery: item.gallery ?? [],
        links: item.links ?? [],
    };
}

function toResearch(item: StoredItem, lang: Language): ResearchProject {
    const t = item[lang];
    return {
        id: item.id,
        slug: item.slug,
        date: item.date,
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
        date: item.date,
        name: t.title,
        description: t.description,
        fullDescription: t.fullDescription,
        content: t.content,
        logo: item.image,
    };
}

// Bài có sẵn được ghim lên trang chủ mặc định (trường pinned trong data/*.ts).
function builtinPinned(section: Section, slug: string): boolean {
    const entry = BUILTIN[section].vi.find((e) => e.slug === slug);
    return Boolean(entry && "pinned" in entry && entry.pinned);
}

// Danh sách bài của một mục theo thứ tự hiển thị (ngày mới nhất lên đầu, bài không có ngày xuống cuối),
// kèm trạng thái cho trang quản trị.
export function buildEntries(section: Section, stored: StoredContent): AdminEntry[] {
    const hidden = new Set(stored.hidden[section]);
    const pins = stored.pins[section];
    const pinnable = PIN_LIMITS[section] !== undefined;
    const builtin: AdminEntry[] = BUILTIN[section].vi.map((entry) => {
        const override = stored.overrides[section][entry.slug];
        const item = override ?? getBuiltinItem(section, entry.slug)!;
        return {
            source: "builtin",
            edited: Boolean(override),
            hidden: hidden.has(entry.slug),
            pinned: pinnable && (pins[item.id] ?? builtinPinned(section, entry.slug)),
            item,
        };
    });
    const custom: AdminEntry[] = [...stored.items[section]]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((item) => ({ source: "custom", edited: false, hidden: false, pinned: pinnable && Boolean(pins[item.id]), item }));
    // Cùng ngày: bài admin đăng (mới nhất trước) đứng trước bài có sẵn. sort() giữ nguyên thứ tự khi bằng nhau.
    return [...custom, ...builtin].sort((a, b) => compareDateDesc(a.item.date, b.item.date));
}

function visible<T>(section: Section, stored: StoredContent, convert: (item: StoredItem, lang: Language) => T): Localized<T> {
    const entries = buildEntries(section, stored).filter((e) => !e.hidden);
    const build = (lang: Language) => entries.map((e) => ({ ...convert(e.item, lang), pinned: e.pinned }));
    return { vi: build("vi"), en: build("en") };
}

// Toàn bộ nội dung website = dữ liệu trong code (đã áp dụng chỉnh sửa / ẩn) + bài admin đăng.
export async function getSiteContent(): Promise<SiteContent> {
    const stored = await readStored();
    return {
        products: visible("products", stored, toProduct),
        activities: visible("activities", stored, toActivity),
        researchProjects: visible("research", stored, toResearch),
        partners: visible("partners", stored, toPartner),
    };
}

// Các slug đang dùng của một mục, để tạo slug không trùng.
export async function getUsedSlugs(section: Section): Promise<Set<string>> {
    const stored = await readStored();
    return new Set([...BUILTIN[section].vi.map((e) => e.slug), ...stored.items[section].map((i) => i.slug)]);
}

export function isSection(value: string): value is Section {
    return (SECTIONS as readonly string[]).includes(value);
}
