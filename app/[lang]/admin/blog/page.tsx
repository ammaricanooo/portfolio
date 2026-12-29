import type { Metadata } from "next";
import AdminBlog from "../../../components/admin/AdminBlog";
import { requireAdminSession } from "../../../lib/adminAuth";
import { buildPageMetadata } from "../../../lib/seo";
import type { BlogPostItem } from "../../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin/blog",
    title: "Blog | Admin",
    description: "Private admin blog manager.",
    noIndex: true,
  });
}

export default async function AdminBlogPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(safeLang, `/${safeLang}/admin/blog`);

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .order("published_at", { ascending: false });

  return <AdminBlog initialBlog={(data ?? []) as BlogPostItem[]} />;
}
