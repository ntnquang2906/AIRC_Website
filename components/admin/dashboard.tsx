"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import ProductCard from "@/components/cards/product-card";
import ActivityCard from "@/components/cards/activity-card";
import ResearchCard from "@/components/cards/research-card";
import PartnerCard from "@/components/cards/partner-card";
import type { ResearchStatus, Section, StoredContent, StoredItem } from "@/lib/content/types";

// ---------- định dạng cố định của từng mục ----------

type FieldKey = "title" | "category" | "dateTime" | "description" | "fullDescription" | "content";

type SectionConfig = {
    label: string;
    noun: string;
    publicPath: string;
    fields: { key: FieldKey; label: string; hint?: string; rows?: number; max: number }[];
    image?: { label: string; required: boolean; hint: string };
    video?: boolean;
    status?: boolean;
};

const COMMON_TEXT: SectionConfig["fields"] = [
    { key: "description", label: "Tóm tắt ngắn", hint: "Hiện trên thẻ ở trang chủ và trang danh sách (khoảng 1–3 câu).", rows: 3, max: 600 },
    { key: "fullDescription", label: "Mô tả đầu trang chi tiết", hint: "Đoạn giới thiệu nằm ngay dưới tiêu đề khi mở trang chi tiết.", rows: 4, max: 5000 },
    { key: "content", label: "Nội dung chi tiết", hint: "Phần “Thông tin chi tiết”. Mỗi đoạn văn cách nhau bằng MỘT DÒNG TRỐNG.", rows: 10, max: 20000 },
];

const SECTIONS: Record<Section, SectionConfig> = {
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
            { key: "dateTime", label: "Thời gian", hint: "Ví dụ: 15/03/2026 hoặc Tháng 3/2026", max: 80 },
            ...COMMON_TEXT,
        ],
        image: { label: "Ảnh sự kiện", required: true, hint: "JPG/PNG/WEBP, tối đa 10MB. Ảnh ngang hiển thị đẹp nhất." },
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

const STATUS_LABELS: Record<ResearchStatus, string> = {
    ongoing: "Đang nghiên cứu",
    under_review: "Đang review",
    published: "Đã công bố",
};

const SECTION_ORDER: Section[] = ["products", "activities", "research", "partners"];

type FormState = Record<`${"vi" | "en"}_${FieldKey}`, string> & { status: ResearchStatus };

const emptyForm = (): FormState => ({
    vi_title: "", vi_category: "", vi_dateTime: "", vi_description: "", vi_fullDescription: "", vi_content: "",
    en_title: "", en_category: "", en_dateTime: "", en_description: "", en_fullDescription: "", en_content: "",
    status: "ongoing",
});

// ---------- dashboard ----------

export default function AdminDashboard({
    username,
    stored,
    builtIn,
}: {
    username: string;
    stored: StoredContent;
    builtIn: Record<Section, number>;
}) {
    const router = useRouter();
    const [section, setSection] = useState<Section>("products");

    const logout = async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.replace("/admin/login");
        router.refresh();
    };

    return (
        <div>
            <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <Image src="/images/logo.png" alt="AIRC" width={36} height={36} />
                        <div className="leading-tight">
                            <p className="font-bold text-red-800">Quản trị AIRC</p>
                            <p className="text-xs text-gray-500">Đăng nhập: {username}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                        <Link href="/" target="_blank" className="rounded-lg px-3 py-2 text-gray-600 transition hover:bg-gray-100">
                            Xem website ↗
                        </Link>
                        <button onClick={logout} className="rounded-lg border border-gray-300 px-3 py-2 font-medium text-gray-700 transition hover:border-red-300 hover:text-red-700">
                            Đăng xuất
                        </button>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
                {/* Tabs */}
                <div className="flex flex-wrap gap-2">
                    {SECTION_ORDER.map((key) => (
                        <button
                            key={key}
                            onClick={() => setSection(key)}
                            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${section === key
                                ? "bg-red-700 text-white shadow-md shadow-red-700/30"
                                : "bg-white text-gray-600 ring-1 ring-gray-200 hover:text-red-700 hover:ring-red-200"
                                }`}
                        >
                            {SECTIONS[key].label}
                            <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${section === key ? "bg-white/20" : "bg-gray-100"}`}>
                                {builtIn[key] + stored[key].length}
                            </span>
                        </button>
                    ))}
                </div>

                {/* key: đổi tab thì form mới hoàn toàn */}
                <SectionPanel key={section} section={section} items={stored[section]} builtInCount={builtIn[section]} />
            </div>
        </div>
    );
}

// ---------- một mục: form thêm mới + danh sách ----------

function SectionPanel({ section, items, builtInCount }: { section: Section; items: StoredItem[]; builtInCount: number }) {
    const router = useRouter();
    const config = SECTIONS[section];
    const formRef = useRef<HTMLFormElement>(null);

    const [form, setForm] = useState<FormState>(emptyForm);
    const [image, setImage] = useState<File | null>(null);
    const [video, setVideo] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>("");
    const [progress, setProgress] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState<{ url: string } | null>(null);
    const [deleting, setDeleting] = useState<string | null>(null);

    // Ảnh xem trước: tạo URL tạm khi chọn file, giải phóng URL cũ.
    const pickImage = (file: File | null) => {
        setImage(file);
        setImagePreview((old) => {
            if (old) URL.revokeObjectURL(old);
            return file ? URL.createObjectURL(file) : "";
        });
    };

    const set = (name: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((prev) => ({ ...prev, [name]: e.target.value }));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess(null);
        if (config.image?.required && !image) {
            setError("Vui lòng chọn ảnh.");
            return;
        }

        const data = new FormData();
        data.set("section", section);
        Object.entries(form).forEach(([key, value]) => data.set(key, value));
        if (image) data.set("image", image);
        if (video) data.set("video", video);

        // Dùng XMLHttpRequest để hiện % tải lên (video có thể nặng).
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/admin/items");
        xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => {
            setProgress(null);
            let body: { message?: string; url?: string } = {};
            try {
                body = JSON.parse(xhr.responseText);
            } catch {
                /* ignore */
            }
            if (xhr.status === 401) {
                router.replace("/admin/login");
                return;
            }
            if (xhr.status >= 200 && xhr.status < 300 && body.url) {
                setSuccess({ url: body.url });
                setForm(emptyForm());
                pickImage(null);
                setVideo(null);
                formRef.current?.reset();
                router.refresh();
                window.scrollTo({ top: 0, behavior: "smooth" });
            } else {
                setError(body.message ?? "Không lưu được, vui lòng thử lại.");
            }
        };
        xhr.onerror = () => {
            setProgress(null);
            setError("Mất kết nối tới máy chủ.");
        };
        setProgress(0);
        xhr.send(data);
    };

    const handleDelete = async (item: StoredItem) => {
        if (!window.confirm(`Xoá "${item.vi.title}" khỏi website? Ảnh/video đi kèm cũng bị xoá và không khôi phục được.`)) return;
        setDeleting(item.id);
        const res = await fetch(`/api/admin/items/${section}/${item.id}`, { method: "DELETE" });
        setDeleting(null);
        if (res.status === 401) {
            router.replace("/admin/login");
            return;
        }
        if (!res.ok) {
            const body = (await res.json().catch(() => ({}))) as { message?: string };
            window.alert(body.message ?? "Không xoá được.");
            return;
        }
        router.refresh();
    };

    const sortedItems = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const busy = progress !== null;

    return (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
            {/* FORM */}
            <form ref={formRef} onSubmit={handleSubmit} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900">Thêm {config.noun} mới</h2>
                <p className="mt-1 text-sm text-gray-500">
                    Các trường có dấu <span className="text-red-600">*</span> là bắt buộc. Bài đăng hiện lên website ngay sau khi lưu.
                </p>

                {success && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                        <span>Đã đăng thành công!</span>
                        <Link href={success.url} target="_blank" className="font-semibold underline">
                            Xem trên website ↗
                        </Link>
                    </div>
                )}

                <fieldset disabled={busy} className="mt-6 space-y-5">
                    <legend className="mb-4 text-sm font-semibold uppercase tracking-wide text-red-700">Tiếng Việt</legend>
                    {config.fields.map((field) => (
                        <Field key={field.key} label={field.label} hint={field.hint} required>
                            {field.rows ? (
                                <textarea rows={field.rows} maxLength={field.max} required value={form[`vi_${field.key}`]} onChange={set(`vi_${field.key}`)} className={inputClass} />
                            ) : (
                                <input maxLength={field.max} required value={form[`vi_${field.key}`]} onChange={set(`vi_${field.key}`)} className={inputClass} />
                            )}
                        </Field>
                    ))}

                    {config.status && (
                        <Field label="Trạng thái" required>
                            <select value={form.status} onChange={set("status")} className={inputClass}>
                                {(Object.keys(STATUS_LABELS) as ResearchStatus[]).map((s) => (
                                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                                ))}
                            </select>
                        </Field>
                    )}

                    {config.image && (
                        <Field label={config.image.label} hint={config.image.hint} required={config.image.required}>
                            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => pickImage(e.target.files?.[0] ?? null)} className={fileClass} />
                        </Field>
                    )}

                    {config.video && (
                        <Field label="Video giới thiệu (không bắt buộc)" hint="MP4/WEBM, tối đa 300MB. Video hiện ở đầu trang chi tiết; nên nén dưới 30MB để tải nhanh.">
                            <input type="file" accept="video/mp4,video/webm" onChange={(e) => setVideo(e.target.files?.[0] ?? null)} className={fileClass} />
                        </Field>
                    )}

                    <details className="group rounded-xl border border-gray-200 bg-gray-50 p-4">
                        <summary className="cursor-pointer text-sm font-semibold text-gray-700">
                            Bản tiếng Anh <span className="font-normal text-gray-500">(không bắt buộc, trường nào để trống sẽ dùng bản tiếng Việt)</span>
                        </summary>
                        <div className="mt-4 space-y-5">
                            {config.fields.map((field) => (
                                <Field key={field.key} label={`${field.label} (EN)`}>
                                    {field.rows ? (
                                        <textarea rows={Math.min(field.rows, 6)} maxLength={field.max} value={form[`en_${field.key}`]} onChange={set(`en_${field.key}`)} className={inputClass} />
                                    ) : (
                                        <input maxLength={field.max} value={form[`en_${field.key}`]} onChange={set(`en_${field.key}`)} className={inputClass} />
                                    )}
                                </Field>
                            ))}
                        </div>
                    </details>
                </fieldset>

                {error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

                {busy && (
                    <div className="mt-5">
                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                            <div className="h-full rounded-full bg-red-600 transition-all" style={{ width: `${progress}%` }} />
                        </div>
                        <p className="mt-1 text-xs text-gray-500">{progress! < 100 ? `Đang tải lên ${progress}%...` : "Đang xử lý..."}</p>
                    </div>
                )}

                <button type="submit" disabled={busy} className="mt-6 w-full rounded-lg bg-red-700 py-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-60 sm:w-auto sm:px-8">
                    {busy ? "Đang đăng..." : `Đăng ${config.noun}`}
                </button>
            </form>

            {/* PREVIEW + LIST */}
            <aside className="space-y-6">
                <div>
                    <p className="mb-3 text-sm font-semibold text-gray-700">Xem trước thẻ trên website</p>
                    <div className="pointer-events-none select-none">
                        <CardPreview section={section} form={form} image={imagePreview} />
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-semibold text-gray-700">Đã đăng qua trang quản trị ({items.length})</p>
                    <p className="mt-1 text-xs text-gray-500">
                        Ngoài ra còn {builtInCount} {config.noun} có sẵn trong mã nguồn (sửa trong thư mục data/).
                    </p>
                    {sortedItems.length === 0 ? (
                        <p className="mt-4 text-sm text-gray-400">Chưa có bài nào.</p>
                    ) : (
                        <ul className="mt-4 divide-y divide-gray-100">
                            {sortedItems.map((item) => (
                                <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <Link href={`${config.publicPath}/${item.slug}`} target="_blank" className="line-clamp-2 text-sm font-medium text-gray-900 hover:text-red-700">
                                            {item.vi.title}
                                        </Link>
                                        <p className="mt-0.5 text-xs text-gray-400">
                                            {new Date(item.createdAt).toLocaleString("vi-VN")} · {item.createdBy}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(item)}
                                        disabled={deleting === item.id}
                                        className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                    >
                                        {deleting === item.id ? "Đang xoá..." : "Xoá"}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </aside>
        </div>
    );
}

// ---------- xem trước: dùng đúng component thẻ của website ----------

function CardPreview({ section, form, image }: { section: Section; form: FormState; image: string }) {
    const title = form.vi_title || "Tiêu đề sẽ hiện ở đây";
    const description = form.vi_description || "Tóm tắt ngắn sẽ hiện ở đây.";
    switch (section) {
        case "products":
            return <ProductCard slug="preview" title={title} description={description} image={image || "/images/logo.png"} cta="Xem chi tiết" />;
        case "activities":
            return <ActivityCard title={title} description={description} image={image || "/images/logo.png"} />;
        case "research":
            return <ResearchCard title={title} description={description} category={form.vi_category || "Lĩnh vực"} status={form.status} />;
        case "partners":
            return <PartnerCard name={title} description={description} logo={image || undefined} />;
    }
}

// ---------- UI nhỏ ----------

const inputClass =
    "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-gray-50";
const fileClass =
    "mt-1 block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-red-700 hover:file:bg-red-100";

function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
    return (
        <label className="block">
            <span className="text-sm font-medium text-gray-800">
                {label} {required && <span className="text-red-600">*</span>}
            </span>
            {children}
            {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
        </label>
    );
}
