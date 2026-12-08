// Kiểu dữ liệu dùng chung cho nội dung có sẵn trong code (data/*.ts)
// và nội dung admin đăng lên (storage/content.json).
import type { ExtraLink } from "./links";

export type Language = "en" | "vi";

export type Localized<T> = Record<Language, T[]>;

export type ResearchStatus = "published" | "under_review" | "ongoing";

export type Product = {
    id: number | string;
    slug: string;
    /** Ngày (YYYY-MM-DD, có thể chỉ YYYY-MM hoặc YYYY): sắp xếp mới nhất lên đầu, nhóm theo năm */
    date?: string;
    /** Được ghim lên trang chủ */
    pinned?: boolean;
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
    /** Ngày (YYYY-MM-DD, có thể chỉ YYYY-MM hoặc YYYY): sắp xếp mới nhất lên đầu, nhóm theo năm */
    date?: string;
    /** Được ghim lên trang chủ */
    pinned?: boolean;
    title: string;
    description: string;
    fullDescription: string;
    content: string[];
    dateTime: string;
    image?: string;
    /** Ảnh phụ: chỉ hiện ở trang chi tiết (khung ảnh trượt), không hiện trên thẻ */
    gallery?: string[];
    /** Liên kết thêm (YouTube hiện thành video) ở trang chi tiết */
    links?: ExtraLink[];
};

export type ResearchProject = {
    id: number | string;
    slug: string;
    /** Ngày (YYYY-MM-DD, có thể chỉ YYYY-MM hoặc YYYY): sắp xếp mới nhất lên đầu, nhóm theo năm */
    date?: string;
    /** Được ghim lên trang chủ */
    pinned?: boolean;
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
    /** Ngày (YYYY-MM-DD, có thể chỉ YYYY-MM hoặc YYYY): sắp xếp mới nhất lên đầu, nhóm theo năm */
    date?: string;
    /** Được ghim lên trang chủ */
    pinned?: boolean;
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
    /** YYYY-MM-DD (bài có sẵn trong code có thể chỉ ghi YYYY-MM hoặc YYYY) */
    date?: string;
    image?: string;
    video?: string;
    /** Ảnh phụ của hoạt động (trang chi tiết) */
    gallery?: string[];
    /** Liên kết thêm của hoạt động (trang chi tiết) */
    links?: ExtraLink[];
    status?: ResearchStatus;
};

// Nội dung admin quản lý (storage/content.json):
// - items: bài admin tự đăng
// - overrides: bản đã sửa của bài có sẵn trong code (theo slug), đè lên bản gốc
// - hidden: slug các bài có sẵn đã bị ẩn khỏi website
// - pins: ghim / bỏ ghim lên trang chủ theo id bài (đè lên mặc định trong code); lưu riêng để
//   ghim không tính là "đã sửa" và "Về bản gốc" không làm mất ghim
export type StoredContent = {
    items: Record<Section, StoredItem[]>;
    overrides: Record<Section, Record<string, StoredItem>>;
    hidden: Record<Section, string[]>;
    pins: Record<Section, Record<string, boolean>>;
};

// Số bài tối đa được ghim lên trang chủ (bằng số ô của khối đó trên trang chủ).
// Mục không có ở đây thì không ghim (trang chủ hiện tất cả).
export const PIN_LIMITS: Partial<Record<Section, number>> = { products: 4, activities: 4, research: 3 };

// Một dòng trong danh sách bài ở trang quản trị.
export type AdminEntry = {
    /** builtin: có sẵn trong code; custom: admin đăng */
    source: "builtin" | "custom";
    /** Bài có sẵn đã được sửa (có thể khôi phục bản gốc) */
    edited: boolean;
    hidden: boolean;
    /** Đang ghim lên trang chủ */
    pinned: boolean;
    item: StoredItem;
};

// Mã của bài có sẵn trong code dùng trong URL API: "builtin:<slug>".
export const BUILTIN_PREFIX = "builtin:";
