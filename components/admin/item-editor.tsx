"use client";

import { useRouter } from "next/navigation";
import { Fragment, useRef, useState } from "react";
import ProductCard from "@/components/cards/product-card";
import ActivityCard from "@/components/cards/activity-card";
import ResearchCard from "@/components/cards/research-card";
import PartnerCard from "@/components/cards/partner-card";
import type { AdminEntry, ResearchStatus, Section } from "@/lib/content/types";
import { GALLERY_MAX, SECTIONS, STATUS_LABELS, emptyForm, itemToForm, type FormState } from "./config";

// Ảnh / video của bài: bản hiện có, file mới chọn (nếu có), hoặc đánh dấu xoá.
type Media = { current?: string; file: File | null; preview: string; remove: boolean };

const initialMedia = (current?: string): Media => ({ current, file: null, preview: "", remove: false });

// Một ảnh phụ: ảnh đã có trên máy chủ (url) hoặc file mới chọn (file + URL xem trước).
type GalleryImage = { key: string; url?: string; file?: File; preview: string };

type ItemEditorProps = {
    section: Section;
    /** null = thêm bài mới */
    entry: AdminEntry | null;
    onCancel: () => void;
    onSaved: (message: string, url: string) => void;
};

export default function ItemEditor({ section, entry, onCancel, onSaved }: ItemEditorProps) {
    const router = useRouter();
    const config = SECTIONS[section];
    const formRef = useRef<HTMLFormElement>(null);
    const isEdit = entry !== null;
    // Bài có sẵn chỉ ghi tháng / năm (vd. "2025-09"): nhắc admin chọn ngày chính xác.
    const partialDate = entry?.item.date && entry.item.date.length < 10 ? entry.item.date : "";

    const [form, setForm] = useState<FormState>(() => (entry ? itemToForm(entry.item) : emptyForm()));
    const [image, setImage] = useState<Media>(() => initialMedia(entry?.item.image));
    const [video, setVideo] = useState<Media>(() => initialMedia(entry?.item.video));
    const [gallery, setGallery] = useState<GalleryImage[]>(() =>
        (entry?.item.gallery ?? []).map((url) => ({ key: url, url, preview: url })),
    );
    const [progress, setProgress] = useState<number | null>(null);
    const [error, setError] = useState("");

    const set = (name: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((prev) => ({ ...prev, [name]: e.target.value }));

    // Chọn file mới: tạo URL xem trước, giải phóng URL cũ.
    const pickFile = (setter: typeof setImage) => (file: File | null) =>
        setter((prev) => {
            if (prev.preview) URL.revokeObjectURL(prev.preview);
            return { ...prev, file, preview: file ? URL.createObjectURL(file) : "", remove: false };
        });

    const imageShown = image.preview || (image.remove ? "" : image.current ?? "");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (config.image?.required && !imageShown) {
            setError("Mục này bắt buộc phải có ảnh.");
            return;
        }

        const data = new FormData();
        data.set("section", section);
        Object.entries(form).forEach(([key, value]) => data.set(key, value));
        if (image.file) data.set("image", image.file);
        else if (image.remove) data.set("image_action", "remove");
        if (video.file) data.set("video", video.file);
        else if (video.remove) data.set("video_action", "remove");
        if (config.gallery) {
            // Thứ tự ảnh phụ: URL ảnh đã có, hoặc "new:<n>" = file mới thứ n trong gallery_new.
            let n = 0;
            const order = gallery.map((g) => {
                if (g.url) return g.url;
                data.append("gallery_new", g.file!);
                return `new:${n++}`;
            });
            data.set("gallery_order", JSON.stringify(order));
        }

        // Dùng XMLHttpRequest để hiện % tải lên (video có thể nặng).
        const xhr = new XMLHttpRequest();
        xhr.open(isEdit ? "PUT" : "POST", isEdit ? `/api/admin/items/${section}/${encodeURIComponent(entry.item.id)}` : "/api/admin/items");
        xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => {
            setProgress(null);
            let body: { message?: string; url?: string } = {};
            try {
                body = JSON.parse(xhr.responseText);
            } catch {
                /* bỏ qua */
            }
            if (xhr.status === 401) {
                router.replace("/admin/login");
                return;
            }
            if (xhr.status >= 200 && xhr.status < 300 && body.url) {
                onSaved(isEdit ? "Đã lưu thay đổi!" : "Đã đăng thành công!", body.url);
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

    const busy = progress !== null;

    return (
        <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
            <form ref={formRef} onSubmit={handleSubmit} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {isEdit ? `Sửa: ${entry.item.vi.title}` : `Thêm ${config.noun} mới`}
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            {isEdit
                                ? entry.source === "builtin"
                                    ? "Bài có sẵn: bản sửa sẽ đè lên bản gốc, có thể “Về bản gốc” bất cứ lúc nào. Đường dẫn bài giữ nguyên."
                                    : "Đường dẫn bài giữ nguyên khi sửa."
                                : "Các trường có dấu * là bắt buộc. Bài đăng hiện lên website ngay sau khi lưu."}
                        </p>
                    </div>
                    {isEdit && (
                        <button type="button" onClick={onCancel} className="rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100">
                            Huỷ sửa
                        </button>
                    )}
                </div>

                <fieldset disabled={busy} className="mt-6 space-y-5">
                    <legend className="mb-4 text-sm font-semibold uppercase tracking-wide text-red-700">Tiếng Việt</legend>
                    {config.fields.map((field) => (
                        <Fragment key={field.key}>
                            <Field label={field.label} hint={field.hint} required={!field.optional}>
                                {field.rows ? (
                                    <textarea rows={field.rows} maxLength={field.max} required={!field.optional} value={form[`vi_${field.key}`]} onChange={set(`vi_${field.key}`)} className={inputClass} />
                                ) : (
                                    <input maxLength={field.max} required={!field.optional} value={form[`vi_${field.key}`]} onChange={set(`vi_${field.key}`)} className={inputClass} />
                                )}
                            </Field>

                            {/* Ngày tháng năm: ngay sau tiêu đề */}
                            {field.key === "title" && (
                                <Field
                                    label="Ngày tháng năm"
                                    required
                                    hint={
                                        partialDate
                                            ? `Bài gốc chỉ ghi “${partialDate}”, đang tạm lấy ngày 01. Hãy chọn ngày chính xác nếu biết. Trang danh sách sắp xếp bài mới nhất lên đầu và nhóm theo năm.`
                                            : "Trang danh sách sắp xếp bài theo ngày này (mới nhất lên đầu) và nhóm theo năm."
                                    }
                                >
                                    <input type="date" required min="1990-01-01" max="2100-12-31" value={form.date} onChange={set("date")} className={`${inputClass} max-w-[220px]`} />
                                </Field>
                            )}
                        </Fragment>
                    ))}

                    {config.status && (
                        <Field label="Trạng thái" required>
                            <select value={form.status} onChange={set("status")} className={inputClass}>
                                {(Object.keys(STATUS_LABELS) as ResearchStatus[]).map((s) => (
                                    <option key={s} value={s}>
                                        {STATUS_LABELS[s]}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    )}

                    {config.image && (
                        <MediaField
                            kind="image"
                            label={config.image.label}
                            hint={config.image.hint}
                            required={config.image.required}
                            media={image}
                            shown={imageShown}
                            onPick={pickFile(setImage)}
                            onRemove={() => setImage((m) => ({ ...initialMedia(m.current), remove: true }))}
                            onUndo={() => setImage(initialMedia(image.current))}
                        />
                    )}

                    {config.gallery && <GalleryField images={gallery} onChange={setGallery} />}

                    {config.links && (
                        <Field
                            label="Liên kết thêm (không bắt buộc)"
                            hint="Mỗi dòng một link, có thể đặt tên trước dấu |, vd. “Video tổng kết sự kiện | https://youtu.be/...”. Link YouTube sẽ hiện thành video xem ngay trên trang chi tiết."
                        >
                            <textarea
                                rows={3}
                                value={form.links}
                                onChange={set("links")}
                                placeholder={"https://www.youtube.com/watch?v=...\nBài báo trên VNU | https://..."}
                                className={`${inputClass} font-mono text-xs`}
                            />
                        </Field>
                    )}

                    {config.video && (
                        <MediaField
                            kind="video"
                            label="Video giới thiệu (không bắt buộc)"
                            hint="MP4/WEBM, tối đa 300MB. Video hiện ở đầu trang chi tiết; nên nén dưới 30MB để tải nhanh."
                            media={video}
                            shown={video.preview || (video.remove ? "" : video.current ?? "")}
                            onPick={pickFile(setVideo)}
                            onRemove={() => setVideo((m) => ({ ...initialMedia(m.current), remove: true }))}
                            onUndo={() => setVideo(initialMedia(video.current))}
                        />
                    )}

                    <details className="rounded-xl border border-gray-200 bg-gray-50 p-4" open={isEdit}>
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

                <div className="mt-6 flex flex-wrap gap-3">
                    <button type="submit" disabled={busy} className="rounded-lg bg-red-700 px-8 py-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-60">
                        {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : `Đăng ${config.noun}`}
                    </button>
                    {isEdit && (
                        <button type="button" onClick={onCancel} disabled={busy} className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50">
                            Huỷ
                        </button>
                    )}
                </div>
            </form>

            {/* Xem trước: dùng đúng component thẻ của website */}
            <div className="xl:sticky xl:top-24 xl:self-start">
                <p className="mb-3 text-sm font-semibold text-gray-700">Xem trước thẻ trên website</p>
                <div className="pointer-events-none select-none">
                    <CardPreview section={section} form={form} image={imageShown} />
                </div>
            </div>
        </div>
    );
}

// ---------- ảnh / video: giữ, thay hoặc xoá ----------

function MediaField({
    kind,
    label,
    hint,
    required,
    media,
    shown,
    onPick,
    onRemove,
    onUndo,
}: {
    kind: "image" | "video";
    label: string;
    hint: string;
    required?: boolean;
    media: Media;
    shown: string;
    onPick: (file: File | null) => void;
    onRemove: () => void;
    onUndo: () => void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const changed = media.file !== null || media.remove;

    return (
        <div>
            <span className="text-sm font-medium text-gray-800">
                {label} {required && <span className="text-red-600">*</span>}
            </span>

            <div className="mt-2 flex flex-wrap items-start gap-4 rounded-xl border border-gray-200 p-3">
                {shown ? (
                    kind === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element -- xem trước ảnh (có thể là file chưa tải lên)
                        <img src={shown} alt="" className="h-24 w-40 rounded-lg bg-gray-100 object-cover" />
                    ) : (
                        <video src={shown} controls preload="metadata" className="h-24 w-40 rounded-lg bg-black object-cover" />
                    )
                ) : (
                    <div className="flex h-24 w-40 items-center justify-center rounded-lg bg-gray-50 text-xs text-gray-400">
                        {media.remove ? "Sẽ xoá khi lưu" : kind === "image" ? "Chưa có ảnh" : "Chưa có video"}
                    </div>
                )}

                <div className="flex flex-col gap-2 text-sm">
                    <input
                        ref={inputRef}
                        type="file"
                        accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "video/mp4,video/webm"}
                        className="hidden"
                        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
                    />
                    <button type="button" onClick={() => inputRef.current?.click()} className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-700 hover:bg-red-100">
                        {media.current || media.file ? `Chọn ${kind === "image" ? "ảnh" : "video"} khác` : `Chọn ${kind === "image" ? "ảnh" : "video"}`}
                    </button>
                    {media.current && !media.remove && !required && (
                        <button type="button" onClick={onRemove} className="rounded-lg px-4 py-2 text-left text-red-600 hover:bg-red-50">
                            Xoá {kind === "image" ? "ảnh" : "video"}
                        </button>
                    )}
                    {changed && (
                        <button type="button" onClick={() => { if (inputRef.current) inputRef.current.value = ""; onUndo(); }} className="rounded-lg px-4 py-2 text-left text-gray-600 hover:bg-gray-100">
                            Hoàn tác
                        </button>
                    )}
                    {media.file && <span className="max-w-[220px] truncate text-xs text-gray-500">Mới: {media.file.name}</span>}
                </div>
            </div>
            <span className="mt-1 block text-xs text-gray-500">{hint}</span>
        </div>
    );
}

// ---------- ảnh phụ (nhiều ảnh) ----------

function GalleryField({ images, onChange }: { images: GalleryImage[]; onChange: (next: GalleryImage[]) => void }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [note, setNote] = useState("");

    const add = (files: FileList | null) => {
        if (!files?.length) return;
        const room = GALLERY_MAX - images.length;
        const picked = Array.from(files).slice(0, Math.max(room, 0));
        setNote(files.length > picked.length ? `Chỉ thêm được tối đa ${GALLERY_MAX} ảnh phụ.` : "");
        onChange([
            ...images,
            ...picked.map((file) => ({ key: `${file.name}-${file.size}-${Math.random()}`, file, preview: URL.createObjectURL(file) })),
        ]);
        if (inputRef.current) inputRef.current.value = "";
    };

    const remove = (index: number) => {
        const img = images[index];
        if (img.file) URL.revokeObjectURL(img.preview);
        setNote("");
        onChange(images.filter((_, i) => i !== index));
    };

    const move = (index: number, delta: -1 | 1) => {
        const target = index + delta;
        if (target < 0 || target >= images.length) return;
        const next = [...images];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
    };

    return (
        <div>
            <span className="text-sm font-medium text-gray-800">
                Ảnh phụ <span className="font-normal text-gray-500">(không bắt buộc, {images.length}/{GALLERY_MAX})</span>
            </span>

            <div className="mt-2 rounded-xl border border-gray-200 p-3">
                {images.length > 0 && (
                    <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {images.map((img, i) => (
                            <li key={img.key} className="group relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                                {/* eslint-disable-next-line @next/next/no-img-element -- xem trước ảnh (có thể là file chưa tải lên) */}
                                <img src={img.preview} alt="" className="aspect-video w-full object-cover" />
                                <span className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 text-[11px] font-semibold text-white">
                                    {i + 1}
                                </span>
                                {img.file && (
                                    <span className="absolute right-1.5 top-1.5 rounded bg-blue-600 px-1.5 text-[11px] font-semibold text-white">Mới</span>
                                )}
                                <div className="flex items-center justify-between gap-1 border-t border-gray-200 bg-white px-1 py-1 text-xs">
                                    <div className="flex">
                                        <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Lên trước" className="rounded px-2 py-0.5 text-gray-600 hover:bg-gray-100 disabled:opacity-30">
                                            ←
                                        </button>
                                        <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} title="Ra sau" className="rounded px-2 py-0.5 text-gray-600 hover:bg-gray-100 disabled:opacity-30">
                                            →
                                        </button>
                                    </div>
                                    <button type="button" onClick={() => remove(i)} className="rounded px-2 py-0.5 font-medium text-red-600 hover:bg-red-50">
                                        Xoá
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => add(e.target.files)} />
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={images.length >= GALLERY_MAX}
                    className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                    + Thêm ảnh
                </button>
                {note && <span className="ml-3 text-xs text-amber-700">{note}</span>}
            </div>
            <span className="mt-1 block text-xs text-gray-500">
                Có thể chọn nhiều ảnh cùng lúc (JPG/PNG/WEBP, mỗi ảnh tối đa 10MB). Ảnh phụ không hiện trên thẻ, chỉ hiện ở trang chi tiết: khung ảnh
                trượt bắt đầu bằng ảnh sự kiện, rồi tới các ảnh phụ theo thứ tự trên (dùng ← → để đổi thứ tự). Ảnh bị xoá sẽ mất hẳn khỏi máy chủ khi bấm lưu.
            </span>
        </div>
    );
}

// ---------- xem trước thẻ ----------

function CardPreview({ section, form, image }: { section: Section; form: FormState; image: string }) {
    const title = form.vi_title || "Tiêu đề sẽ hiện ở đây";
    const description = form.vi_description || "Tóm tắt ngắn sẽ hiện ở đây.";
    switch (section) {
        case "products":
            return <ProductCard title={title} description={description} image={image || "/images/logo.png"} cta="Xem chi tiết" />;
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
