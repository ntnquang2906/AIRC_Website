"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDate } from "@/lib/content/date";
import { PIN_LIMITS, type AdminEntry, type Section } from "@/lib/content/types";
import { SECTIONS } from "./config";
import ItemEditor from "./item-editor";

// Một mục (vd. Sản phẩm): danh sách mọi bài bên trái, khung thêm / sửa bên phải.
export default function SectionPanel({ section, entries }: { section: Section; entries: AdminEntry[] }) {
    const router = useRouter();
    const config = SECTIONS[section];
    const [editingId, setEditingId] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [flash, setFlash] = useState<{ message: string; url: string } | null>(null);
    // Tăng sau mỗi lần đăng bài mới để form trống trở lại.
    const [newFormKey, setNewFormKey] = useState(0);

    const startEdit = (id: string | null) => {
        setFlash(null);
        setEditingId(id);
    };

    const editing = entries.find((e) => e.item.id === editingId) ?? null;

    const call = async (entry: AdminEntry, init: RequestInit, confirmText?: string) => {
        if (confirmText && !window.confirm(confirmText)) return;
        setBusyId(entry.item.id);
        const res = await fetch(`/api/admin/items/${section}/${encodeURIComponent(entry.item.id)}`, init);
        setBusyId(null);
        if (res.status === 401) {
            router.replace("/admin/login");
            return;
        }
        if (!res.ok) {
            const body = (await res.json().catch(() => ({}))) as { message?: string };
            window.alert(body.message ?? "Không thực hiện được, vui lòng thử lại.");
            return;
        }
        if (entry.item.id === editingId && init.method === "DELETE" && entry.source === "custom") setEditingId(null);
        router.refresh();
    };

    const pinLimit = PIN_LIMITS[section];
    const pinnedCount = entries.filter((e) => e.pinned && !e.hidden).length;

    const patch = (entry: AdminEntry, action: "show" | "reset" | "pin" | "unpin", confirmText?: string) =>
        call(entry, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) }, confirmText);

    return (
        <div className="mt-6 grid gap-8 lg:grid-cols-[380px_1fr]">
            {/* DANH SÁCH BÀI */}
            <aside className="space-y-3 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
                <button
                    onClick={() => startEdit(null)}
                    className={`w-full rounded-xl border-2 border-dashed px-4 py-3 text-sm font-semibold transition ${editingId === null
                        ? "border-red-400 bg-red-50 text-red-700"
                        : "border-gray-300 text-gray-600 hover:border-red-300 hover:text-red-700"
                        }`}
                >
                    + Thêm {config.noun} mới
                </button>

                {pinLimit !== undefined && (
                    <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                        <b>
                            Ghim trang chủ: {pinnedCount}/{pinLimit}
                        </b>{" "}
                        · Trang chủ chỉ hiện các bài được ghim (mới nhất trước). Bấm “Ghim” / “Bỏ ghim” ở từng bài để đổi.
                    </p>
                )}

                {entries.map((entry) => {
                    const { item } = entry;
                    const active = item.id === editingId;
                    const busy = busyId === item.id;
                    return (
                        <div
                            key={item.id}
                            className={`rounded-xl border bg-white p-3 shadow-sm transition ${active ? "border-red-400 ring-2 ring-red-100" : "border-gray-200"} ${entry.hidden ? "opacity-60" : ""}`}
                        >
                            <div className="flex gap-3">
                                {item.image && (
                                    // eslint-disable-next-line @next/next/no-img-element -- ảnh thu nhỏ trong trang quản trị
                                    <img src={item.image} alt="" className="h-14 w-20 shrink-0 rounded-md bg-gray-100 object-cover" />
                                )}
                                <div className="min-w-0 flex-1">
                                    <p className="line-clamp-2 text-sm font-semibold text-gray-900">{item.vi.title}</p>
                                    <div className="mt-1 flex flex-wrap gap-1 text-[11px]">
                                        {entry.source === "builtin" ? <Badge>Có sẵn</Badge> : <Badge tone="blue">Admin đăng</Badge>}
                                        {entry.edited && <Badge tone="amber">Đã sửa</Badge>}
                                        {entry.pinned && !entry.hidden && <Badge tone="amber">📌 Trang chủ</Badge>}
                                        {item.date && <Badge tone="gray">{formatDate(item.date, "vi")}</Badge>}
                                        {entry.hidden && <Badge tone="gray">Đang ẩn</Badge>}
                                        {item.video && <Badge tone="gray">Có video</Badge>}
                                        {item.gallery?.length ? <Badge tone="gray">+{item.gallery.length} ảnh phụ</Badge> : null}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-1 border-t border-gray-100 pt-2 text-xs font-medium">
                                <ActionButton onClick={() => startEdit(item.id)} disabled={busy}>
                                    Sửa
                                </ActionButton>
                                {!entry.hidden && (
                                    <Link href={`${config.publicPath}/${item.slug}`} target="_blank" className="rounded-md px-2 py-1 text-gray-600 hover:bg-gray-100">
                                        Xem ↗
                                    </Link>
                                )}
                                {pinLimit !== undefined && !entry.hidden && (
                                    <ActionButton
                                        disabled={busy || (!entry.pinned && pinnedCount >= pinLimit)}
                                        title={!entry.pinned && pinnedCount >= pinLimit ? `Đã ghim đủ ${pinLimit} bài, hãy bỏ ghim một bài khác trước` : undefined}
                                        onClick={() => patch(entry, entry.pinned ? "unpin" : "pin")}
                                    >
                                        {entry.pinned ? "Bỏ ghim" : "📌 Ghim"}
                                    </ActionButton>
                                )}
                                {entry.source === "builtin" && entry.hidden && (
                                    <ActionButton onClick={() => patch(entry, "show")} disabled={busy}>
                                        Hiện lại
                                    </ActionButton>
                                )}
                                {entry.source === "builtin" && !entry.hidden && (
                                    <ActionButton
                                        tone="red"
                                        disabled={busy}
                                        onClick={() =>
                                            call(entry, { method: "DELETE" }, `Ẩn "${item.vi.title}" khỏi website? Có thể hiện lại bất cứ lúc nào.`)
                                        }
                                    >
                                        Ẩn
                                    </ActionButton>
                                )}
                                {entry.edited && (
                                    <ActionButton
                                        disabled={busy}
                                        onClick={() =>
                                            patch(entry, "reset", `Bỏ mọi chỉnh sửa của "${item.vi.title}" và quay về bản gốc? Ảnh / video đã tải lên cho bản sửa sẽ bị xoá.`)
                                        }
                                    >
                                        Về bản gốc
                                    </ActionButton>
                                )}
                                {entry.source === "custom" && (
                                    <ActionButton
                                        tone="red"
                                        disabled={busy}
                                        onClick={() =>
                                            call(entry, { method: "DELETE" }, `Xoá hẳn "${item.vi.title}"? Ảnh / video đi kèm cũng bị xoá và không khôi phục được.`)
                                        }
                                    >
                                        Xoá
                                    </ActionButton>
                                )}
                            </div>
                        </div>
                    );
                })}
            </aside>

            <div>
                {flash && (
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                        <span>{flash.message}</span>
                        <Link href={flash.url} target="_blank" className="font-semibold underline">
                            Xem trên website ↗
                        </Link>
                    </div>
                )}

                {/* KHUNG THÊM / SỬA: key đổi theo bài (và lần lưu) để nạp lại dữ liệu mới nhất */}
                <ItemEditor
                    key={editing ? `${editing.item.id}:${editing.item.updatedAt ?? ""}` : `new-${newFormKey}`}
                    section={section}
                    entry={editing}
                    onCancel={() => startEdit(null)}
                    onSaved={(message, url) => {
                        setFlash({ message, url });
                        if (!editing) setNewFormKey((k) => k + 1);
                    }}
                />
            </div>
        </div>
    );
}

function Badge({ children, tone = "red" }: { children: React.ReactNode; tone?: "red" | "blue" | "amber" | "gray" }) {
    const tones = {
        red: "bg-red-50 text-red-700",
        blue: "bg-blue-50 text-blue-700",
        amber: "bg-amber-50 text-amber-700",
        gray: "bg-gray-100 text-gray-600",
    };
    return <span className={`rounded px-1.5 py-0.5 font-medium ${tones[tone]}`}>{children}</span>;
}

function ActionButton({
    children,
    onClick,
    disabled,
    tone = "gray",
    title,
}: {
    children: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
    tone?: "gray" | "red";
    title?: string;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            title={title}
            className={`rounded-md px-2 py-1 transition disabled:opacity-50 ${tone === "red" ? "text-red-600 hover:bg-red-50" : "text-gray-700 hover:bg-gray-100"}`}
        >
            {children}
        </button>
    );
}
