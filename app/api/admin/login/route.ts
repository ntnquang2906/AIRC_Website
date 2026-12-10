import { NextResponse } from "next/server";
import {
    SESSION_COOKIE,
    clearLoginFailures,
    createSessionToken,
    isSameOrigin,
    loginLockedFor,
    recordLoginFailure,
    verifyCredentials,
} from "@/lib/admin/auth";

export async function POST(req: Request) {
    if (!isSameOrigin(req)) {
        return NextResponse.json({ message: "Yêu cầu không hợp lệ." }, { status: 403 });
    }

    let username = "";
    let password = "";
    try {
        const body = (await req.json()) as { username?: unknown; password?: unknown };
        username = typeof body.username === "string" ? body.username.trim() : "";
        password = typeof body.password === "string" ? body.password : "";
    } catch {
        return NextResponse.json({ message: "Yêu cầu không hợp lệ." }, { status: 400 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const keys = [`ip:${ip}`, `user:${username}`];
    const locked = Math.max(...keys.map(loginLockedFor));
    if (locked > 0) {
        return NextResponse.json(
            { message: `Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ${locked} phút.` },
            { status: 429 },
        );
    }

    if (!username || !password || !(await verifyCredentials(username, password))) {
        keys.forEach(recordLoginFailure);
        return NextResponse.json({ message: "Sai tên đăng nhập hoặc mật khẩu." }, { status: 401 });
    }

    keys.forEach(clearLoginFailures);
    const { token, maxAge } = await createSessionToken(username);
    // Cookie "Secure" chỉ được trình duyệt lưu khi trang chạy qua HTTPS;
    // nếu web đang chạy HTTP (vd. http://<IP>:3002) thì không bật, kẻo không đăng nhập được.
    const isHttps =
        new URL(req.url).protocol === "https:" ||
        req.headers.get("x-forwarded-proto")?.split(",")[0].trim() === "https";
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "strict",
        secure: isHttps,
        path: "/",
        maxAge,
    });
    return res;
}
