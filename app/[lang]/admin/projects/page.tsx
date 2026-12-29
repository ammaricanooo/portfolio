import type { Metadata } from "next";
import AdminProjects from "../../../components/admin/AdminProjects";
import { requireAdminSession } from "../../../lib/adminAuth";
import { buildPageMetadata } from "../../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin/projects",
    title: "Projects | Admin",
    description: "Private admin projects manager.",
    noIndex: true,
  });
}

export default async function AdminProjectsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(
    safeLang,
    `/${safeLang}/admin/projects`
  );

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("projects")
    .select("*")
    .order("display_order", { ascending: true });

  return <AdminProjects initialProjects={data ?? []} />;
}
