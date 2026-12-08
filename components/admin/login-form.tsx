"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginForm({ hasAdmin }: { hasAdmin: boolean }) {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await fetch("/api/admin/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });
            if (res.ok) {
                router.replace("/admin");
                router.refresh();
                return;
            }
            const data = (await res.json().catch(() => ({}))) as { message?: string };
            setError(data.message ?? "Đăng nhập thất bại.");
        } catch {
            setError("Không kết nối được máy chủ.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-50 via-white to-red-100 px-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-xl shadow-red-950/5"
            >
                <div className="flex items-center gap-3">
                    <Image src="/images/logo.png" alt="AIRC" width={44} height={44} />
                    <div>
                        <p className="text-lg font-bold text-red-800">AIRC</p>
                        <p className="text-xs text-gray-500">Trang quản trị nội dung</p>
                    </div>
                </div>

                {!hasAdmin && (
                    <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                        Chưa có tài khoản admin nào. Người quản lý máy chủ cần tạo tài khoản bằng lệnh:
                        <code className="mt-1 block rounded bg-white px-2 py-1 font-mono text-[11px]">
                            npm run admin:add -- &lt;tên&gt; &lt;mật khẩu&gt;
                        </code>
                    </div>
                )}

                <label className="mt-6 block text-sm font-medium text-gray-700">
                    Tên đăng nhập
                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                        required
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    />
                </label>

                <label className="mt-4 block text-sm font-medium text-gray-700">
                    Mật khẩu
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    />
                </label>

                {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-6 w-full rounded-lg bg-red-700 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-60"
                >
                    {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                </button>
            </form>
        </div>
    );
}
