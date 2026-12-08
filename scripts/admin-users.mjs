// Quản lý tài khoản admin. Tạo hoặc đổi mật khẩu tài khoản admin.
//   npm run admin:add -- <tên đăng nhập> <mật khẩu>
// Xoá tài khoản:
//   npm run admin:remove -- <tên đăng nhập>
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const storageDir = path.resolve(process.cwd(), process.env.AIRC_STORAGE_DIR ?? "storage");
const usersFile = path.join(storageDir, "admin-users.json");

async function readUsers() {
    try {
        return JSON.parse(await fs.readFile(usersFile, "utf8"));
    } catch {
        return [];
    }
}

async function writeUsers(users) {
    await fs.mkdir(storageDir, { recursive: true });
    await fs.writeFile(usersFile, JSON.stringify(users, null, 2), { mode: 0o600 });
}

const [command, username, password] = process.argv.slice(2);

if (command === "add") {
    if (!username || !password) {
        console.error("Cách dùng: npm run admin:add -- <tên đăng nhập> <mật khẩu>");
        process.exit(1);
    }
    if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
        console.error("Tên đăng nhập chỉ gồm chữ không dấu, số, dấu . _ - (3–32 ký tự).");
        process.exit(1);
    }
    if (password.length < 10) {
        console.error("Mật khẩu cần ít nhất 10 ký tự.");
        process.exit(1);
    }
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    const users = (await readUsers()).filter((u) => u.username !== username);
    users.push({ username, salt, hash });
    await writeUsers(users);
    console.log(`Đã lưu tài khoản "${username}". Tổng số tài khoản: ${users.length}.`);
} else if (command === "remove") {
    const users = await readUsers();
    const next = users.filter((u) => u.username !== username);
    if (next.length === users.length) {
        console.error(`Không có tài khoản "${username}".`);
        process.exit(1);
    }
    await writeUsers(next);
    console.log(`Đã xoá tài khoản "${username}".`);
} else if (command === "list") {
    const users = await readUsers();
    console.log(users.length ? users.map((u) => `- ${u.username}`).join("\n") : "Chưa có tài khoản nào.");
} else {
    console.error("Lệnh: add | remove | list");
    process.exit(1);
}
