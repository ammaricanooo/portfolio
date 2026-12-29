import type { Metadata } from "next";
import AdminOverview, { type AdminStats } from "../../components/admin/AdminOverview";
import { requireAdminSession } from "../../lib/adminAuth";
import { buildPageMetadata } from "../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin",
    title: "Admin",
    description: "Private admin area.",
    noIndex: true,
  });
}

export default async function AdminPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(safeLang, `/${safeLang}/admin`);

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const [
    totalMessagesRes,
    unreadMessagesRes,
    projectsRes,
    publishedPostsRes,
    draftPostsRes,
    certsRes,
    expsRes,
    eduRes,
    awardsRes,
    changelogRes,
    gbRes,
  ] = await Promise.all([
    supabase.from("contact_messages").select("id", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("blog_posts").select("id", { count: "exact", head: true }).eq("published", true),
    supabase.from("blog_posts").select("id", { count: "exact", head: true }).eq("published", false),
    supabase.from("certificates").select("id", { count: "exact", head: true }),
    supabase.from("experiences").select("id", { count: "exact", head: true }),
    supabase.from("education").select("id", { count: "exact", head: true }),
    supabase.from("awards").select("id", { count: "exact", head: true }),
    supabase.from("changelog_entries").select("id", { count: "exact", head: true }),
    supabase.from("guestbook_entries").select("id", { count: "exact", head: true }),
  ]);

  const stats: AdminStats = {
    totalMessages: totalMessagesRes.count ?? 0,
    unreadMessages: unreadMessagesRes.count ?? 0,
    projects: projectsRes.count ?? 0,
    publishedPosts: publishedPostsRes.count ?? 0,
    draftPosts: draftPostsRes.count ?? 0,
    certificates: certsRes.count ?? 0,
    experiences: expsRes.count ?? 0,
    education: eduRes.count ?? 0,
    awards: awardsRes.count ?? 0,
    changelog: changelogRes.count ?? 0,
    guestbook: gbRes.count ?? 0,
  };

  return <AdminOverview stats={stats} />;
}
