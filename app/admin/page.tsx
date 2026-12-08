import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { buildEntries, readStored } from "@/lib/content/store";
import { SECTIONS, type AdminEntry, type Section } from "@/lib/content/types";
import AdminDashboard from "@/components/admin/dashboard";

export default async function AdminPage() {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/admin/login");

    const stored = await readStored();
    const entries = Object.fromEntries(SECTIONS.map((s) => [s, buildEntries(s, stored)])) as Record<Section, AdminEntry[]>;

    return <AdminDashboard username={admin.username} entries={entries} />;
}
