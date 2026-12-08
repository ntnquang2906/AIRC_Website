// Kiểu dữ liệu dùng chung cho nội dung có sẵn trong code (data/*.ts)
// và nội dung admin đăng lên (storage/content.json).

export type Language = "en" | "vi";

export type Localized<T> = Record<Language, T[]>;

export type ResearchStatus = "published" | "under_review" | "ongoing";

export type Product = {
    id: number | string;
    slug: string;
    title: string;
    description: string;
    fullDescription: string;
    content: string[];
    image: string;
    video?: string;
};

export type Activity = {
    id: number | string;
    slug: string;
    title: string;
    description: string;
    fullDescription: string;
    content: string[];
    dateTime: string;
    image?: string;
    /** Ảnh phụ: chỉ hiện ở trang chi tiết (khung ảnh trượt), không hiện trên thẻ */
    gallery?: string[];
};

export type ResearchProject = {
    id: number | string;
    slug: string;
    category: string;
    status: ResearchStatus;
    title: string;
    description: string;
    fullDescription: string;
    content: string[];
};

export type Partner = {
    id: number | string;
    slug: string;
    name: string;
    description: string;
    fullDescription: string;
    content: string[];
    logo?: string;
};

export type SiteContent = {
    products: Localized<Product>;
    activities: Localized<Activity>;
    researchProjects: Localized<ResearchProject>;
    partners: Localized<Partner>;
};

export const SECTIONS = ["products", "activities", "research", "partners"] as const;
export type Section = (typeof SECTIONS)[number];

// Một bản ghi do admin tạo: phần chữ có hai ngôn ngữ, phần media dùng chung.
export type LocalizedText = {
    title: string;
    description: string;
    fullDescription: string;
    content: string[];
    category?: string; // nghiên cứu
    dateTime?: string; // hoạt động
};

export type StoredItem = {
    id: string;
    slug: string;
    createdAt: string;
    createdBy: string;
    updatedAt?: string;
    updatedBy?: string;
    vi: LocalizedText;
    en: LocalizedText;
    image?: string;
    video?: string;
    /** Ảnh phụ của hoạt động (trang chi tiết) */
    gallery?: string[];
    status?: ResearchStatus;
};

// Nội dung admin quản lý (storage/content.json):
// - items: bài admin tự đăng
// - overrides: bản đã sửa của bài có sẵn trong code (theo slug), đè lên bản gốc
// - hidden: slug các bài có sẵn đã bị ẩn khỏi website
export type StoredContent = {
    items: Record<Section, StoredItem[]>;
    overrides: Record<Section, Record<string, StoredItem>>;
    hidden: Record<Section, string[]>;
};

// Một dòng trong danh sách bài ở trang quản trị.
export type AdminEntry = {
    /** builtin: có sẵn trong code; custom: admin đăng */
    source: "builtin" | "custom";
    /** Bài có sẵn đã được sửa (có thể khôi phục bản gốc) */
    edited: boolean;
    hidden: boolean;
    item: StoredItem;
};

// Mã của bài có sẵn trong code dùng trong URL API: "builtin:<slug>".
export const BUILTIN_PREFIX = "builtin:";
