"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminEntry, Section } from "@/lib/content/types";
import { SECTIONS, SECTION_ORDER } from "./config";
import SectionPanel from "./section-panel";

export default function AdminDashboard({
    username,
    entries,
}: {
    username: string;
    entries: Record<Section, AdminEntry[]>;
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
                <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <Image src="/images/logo.png" alt="AIRC" width={36} height={36} />
                        <div className="leading-tight">
                            <p className="font-bold text-red-800">Quản trị nội dung AIRC</p>
                            <p className="text-xs text-gray-500">Đăng nhập: {username}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                        <Link href="/" target="_blank" className="rounded-lg px-3 py-2 text-gray-600 transition hover:bg-gray-100">
                            Xem website ↗
                        </Link>
                        <button
                            onClick={logout}
                            className="rounded-lg border border-gray-300 px-3 py-2 font-medium text-gray-700 transition hover:border-red-300 hover:text-red-700"
                        >
                            Đăng xuất
                        </button>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
                <div className="flex flex-wrap gap-2">
                    {SECTION_ORDER.map((key) => {
                        const visible = entries[key].filter((e) => !e.hidden).length;
                        return (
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
                                    {visible}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* key: đổi tab thì panel mới hoàn toàn */}
                <SectionPanel key={section} section={section} entries={entries[section]} />
            </div>
        </div>
    );
}
