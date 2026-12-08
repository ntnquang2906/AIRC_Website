// Chỉ chạy phía server. Tài khoản admin lưu trong storage/admin-users.json
// (mật khẩu được băm bằng scrypt), tạo bằng: npm run admin:add -- <tên> <mật khẩu>
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { STORAGE_DIR } from "@/lib/content/store";

export const SESSION_COOKIE = "airc_admin";
const SESSION_HOURS = 8;
const USERS_FILE = path.join(STORAGE_DIR, "admin-users.json");
const SECRET_FILE = path.join(STORAGE_DIR, ".session-secret");

type AdminUser = { username: string; salt: string; hash: string };

// ---------- mật khẩu ----------

function scrypt(password: string, salt: string): Promise<Buffer> {
    return new Promise((resolve, reject) =>
        crypto.scrypt(password, salt, 64, (err, key) => (err ? reject(err) : resolve(key))),
    );
}

async function readUsers(): Promise<AdminUser[]> {
    try {
        return JSON.parse(await fs.readFile(USERS_FILE, "utf8")) as AdminUser[];
    } catch {
        return [];
    }
}

// Hash giả để so sánh khi tên đăng nhập không tồn tại, giúp thời gian phản hồi như nhau.
const DUMMY_SALT = crypto.randomBytes(16).toString("hex");

export async function verifyCredentials(username: string, password: string): Promise<boolean> {
    const users = await readUsers();
    const user = users.find((u) => u.username === username);
    const derived = await scrypt(password, user?.salt ?? DUMMY_SALT);
    if (!user) return false;
    const expected = Buffer.from(user.hash, "hex");
    return expected.length === derived.length && crypto.timingSafeEqual(expected, derived);
}

export async function hasAnyAdmin(): Promise<boolean> {
    return (await readUsers()).length > 0;
}

// ---------- phiên đăng nhập (cookie ký HMAC) ----------

let secretPromise: Promise<Buffer> | null = null;

function getSecret(): Promise<Buffer> {
    if (process.env.ADMIN_SESSION_SECRET) {
        return Promise.resolve(Buffer.from(process.env.ADMIN_SESSION_SECRET));
    }
    secretPromise ??= (async () => {
        try {
            return Buffer.from(await fs.readFile(SECRET_FILE, "utf8"), "hex");
        } catch {
            const secret = crypto.randomBytes(32);
            await fs.mkdir(STORAGE_DIR, { recursive: true });
            await fs.writeFile(SECRET_FILE, secret.toString("hex"), { mode: 0o600 });
            return secret;
        }
    })();
    return secretPromise;
}

async function sign(payload: string): Promise<string> {
    return crypto.createHmac("sha256", await getSecret()).update(payload).digest("base64url");
}

export async function createSessionToken(username: string): Promise<{ token: string; maxAge: number }> {
    const maxAge = SESSION_HOURS * 3600;
    const payload = Buffer.from(JSON.stringify({ u: username, exp: Date.now() + maxAge * 1000 })).toString("base64url");
    return { token: `${payload}.${await sign(payload)}`, maxAge };
}

export async function readSession(token: string | undefined): Promise<{ username: string } | null> {
    if (!token) return null;
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    const expected = Buffer.from(await sign(payload));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null;
    try {
        const { u, exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { u: string; exp: number };
        if (typeof u !== "string" || typeof exp !== "number" || exp < Date.now()) return null;
        // Tài khoản đã bị xoá thì phiên cũ cũng hết hiệu lực.
        if (!(await readUsers()).some((user) => user.username === u)) return null;
        return { username: u };
    } catch {
        return null;
    }
}

export async function getCurrentAdmin(): Promise<{ username: string } | null> {
    const store = await cookies();
    return readSession(store.get(SESSION_COOKIE)?.value);
}

// Chặn request ghi dữ liệu đến từ trang web khác (CSRF).
export function isSameOrigin(req: Request): boolean {
    const origin = req.headers.get("origin");
    if (!origin) return false;
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    try {
        return new URL(origin).host === host;
    } catch {
        return false;
    }
}

// ---------- giới hạn số lần đăng nhập sai ----------

const attempts = new Map<string, { count: number; lockedUntil: number }>();
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 10;

export function loginLockedFor(key: string): number {
    const entry = attempts.get(key);
    if (!entry || entry.lockedUntil < Date.now()) return 0;
    return Math.ceil((entry.lockedUntil - Date.now()) / 60000);
}

export function recordLoginFailure(key: string) {
    const entry = attempts.get(key) ?? { count: 0, lockedUntil: 0 };
    entry.count += 1;
    if (entry.count >= MAX_ATTEMPTS) {
        entry.count = 0;
        entry.lockedUntil = Date.now() + LOCK_MINUTES * 60000;
    }
    attempts.set(key, entry);
}

export function clearLoginFailures(key: string) {
    attempts.delete(key);
}
