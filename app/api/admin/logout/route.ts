import { NextResponse } from "next/server";
import { SESSION_COOKIE, isSameOrigin } from "@/lib/admin/auth";

export async function POST(req: Request) {
    if (!isSameOrigin(req)) {
        return NextResponse.json({ message: "Yêu cầu không hợp lệ." }, { status: 403 });
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
    return res;
}
