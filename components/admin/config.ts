// Định dạng cố định của từng mục trong trang quản trị (trường nào, nhãn gì, có ảnh / video không).
// Phải khớp với RULES trong lib/admin/item-form.ts (phía server kiểm tra lại).
import { researchStatusLabels } from "@/data/translations/research";
import { toDateInput } from "@/lib/content/date";
import { linksToText } from "@/lib/content/links";
import type { LocalizedText, ResearchStatus, Section, StoredItem } from "@/lib/content/types";

export type FieldKey = "title" | "category" | "dateTime" | "description" | "fullDescription" | "content";

export type SectionConfig = {
    label: string;
    noun: string;
    publicPath: string;
    fields: { key: FieldKey; label: string; hint?: string; rows?: number; max: number; optional?: boolean }[];
    image?: { label: string; required: boolean; hint: string };
    video?: boolean;
    /** Ảnh phụ: chỉ hiện ở trang chi tiết (khung ảnh trượt) */
    gallery?: boolean;
    /** Liên kết thêm (YouTube hiện thành video ở trang chi tiết) */
    links?: boolean;
    status?: boolean;
};

export const GALLERY_MAX = 30; // khớp với lib/admin/item-form.ts

const COMMON_TEXT: SectionConfig["fields"] = [
    { key: "description", label: "Tóm tắt ngắn", hint: "Hiện trên thẻ ở trang chủ và trang danh sách (khoảng 1–3 câu).", rows: 3, max: 600 },
    { key: "fullDescription", label: "Mô tả đầu trang chi tiết", hint: "Đoạn giới thiệu nằm ngay dưới tiêu đề khi mở trang chi tiết.", rows: 4, max: 5000 },
    { key: "content", label: "Nội dung chi tiết", hint: "Phần “Thông tin chi tiết”. Mỗi đoạn văn cách nhau bằng MỘT DÒNG TRỐNG.", rows: 10, max: 20000 },
];

export const SECTION_ORDER: Section[] = ["products", "activities", "research", "partners"];

export const SECTIONS: Record<Section, SectionConfig> = {
    products: {
        label: "Sản phẩm",
        noun: "sản phẩm",
        publicPath: "/products",
        fields: [{ key: "title", label: "Tên sản phẩm", max: 200 }, ...COMMON_TEXT],
        image: { label: "Ảnh đại diện", required: true, hint: "JPG/PNG/WEBP, tối đa 10MB. Nên dùng ảnh ngang tỉ lệ 16:9." },
        video: true,
    },
    activities: {
        label: "Hoạt động",
        noun: "hoạt động",
        publicPath: "/activities",
        fields: [
            { key: "title", label: "Tên hoạt động / sự kiện", max: 200 },
            {
                key: "dateTime",
                label: "Thời gian hiển thị (không bắt buộc)",
                hint: "Chữ hiện ở mục “Ngày và thời gian”, vd. “14:00, 15/03/2026” hoặc “15–17/03/2026”. Để trống thì hiện ngày đã chọn ở trên.",
                max: 80,
                optional: true,
            },
            ...COMMON_TEXT,
        ],
        image: { label: "Ảnh sự kiện", required: true, hint: "JPG/PNG/WEBP, tối đa 10MB. Ảnh ngang hiển thị đẹp nhất." },
        gallery: true,
        links: true,
    },
    research: {
        label: "Nghiên cứu",
        noun: "nghiên cứu",
        publicPath: "/research",
        fields: [
            { key: "title", label: "Tên đề tài / công trình", max: 200 },
            { key: "category", label: "Lĩnh vực", hint: "Ví dụ: Xử lý ngôn ngữ tự nhiên, Thị giác máy tính", max: 80 },
            ...COMMON_TEXT,
        ],
        status: true,
    },
    partners: {
        label: "Đối tác",
        noun: "đối tác",
        publicPath: "/cooperation",
        fields: [{ key: "title", label: "Tên đối tác", max: 200 }, ...COMMON_TEXT],
        image: { label: "Logo đối tác (không bắt buộc)", required: false, hint: "PNG nền trong suốt là đẹp nhất, tối đa 10MB." },
    },
};

export const STATUS_LABELS = researchStatusLabels.vi;

// ---------- trạng thái form ----------

export type FormState = Record<`${"vi" | "en"}_${FieldKey}`, string> & { date: string; links: string; status: ResearchStatus };

// Hôm nay theo giờ máy người dùng, dạng YYYY-MM-DD.
const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const emptyForm = (): FormState => ({
    vi_title: "", vi_category: "", vi_dateTime: "", vi_description: "", vi_fullDescription: "", vi_content: "",
    en_title: "", en_category: "", en_dateTime: "", en_description: "", en_fullDescription: "", en_content: "",
    date: today(),
    links: "",
    status: "ongoing",
});

function langToForm(prefix: "vi" | "en", t: LocalizedText) {
    return {
        [`${prefix}_title`]: t.title,
        [`${prefix}_category`]: t.category ?? "",
        [`${prefix}_dateTime`]: t.dateTime ?? "",
        [`${prefix}_description`]: t.description,
        [`${prefix}_fullDescription`]: t.fullDescription,
        [`${prefix}_content`]: t.content.join("\n\n"),
    };
}

// Nạp một bài vào form để sửa.
export function itemToForm(item: StoredItem): FormState {
    return {
        ...emptyForm(),
        ...langToForm("vi", item.vi),
        ...langToForm("en", item.en),
        date: toDateInput(item.date),
        links: linksToText(item.links),
        status: item.status ?? "ongoing",
    } as FormState;
}
