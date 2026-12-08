import { redirect } from "next/navigation";
import { getCurrentAdmin, hasAnyAdmin } from "@/lib/admin/auth";
import LoginForm from "@/components/admin/login-form";

export default async function AdminLoginPage() {
    if (await getCurrentAdmin()) redirect("/admin");
    return <LoginForm hasAdmin={await hasAnyAdmin()} />;
}
