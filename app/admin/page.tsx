import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { readStored } from "@/lib/content/store";
import { products } from "@/data/products";
import { activities } from "@/data/activities";
import { researchProjects } from "@/data/research";
import { partners } from "@/data/partners";
import AdminDashboard from "@/components/admin/dashboard";

export default async function AdminPage() {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/admin/login");

    const stored = await readStored();

    // Số bài có sẵn trong code (không xoá được ở đây) để admin biết tổng số.
    const builtIn = {
        products: products.vi.length,
        activities: activities.vi.length,
        research: researchProjects.vi.length,
        partners: partners.vi.length,
    };

    return <AdminDashboard username={admin.username} stored={stored} builtIn={builtIn} />;
}
