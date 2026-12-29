import type { Metadata } from "next";
import AdminChangelog from "../../../components/admin/AdminChangelog";
import { requireAdminSession } from "../../../lib/adminAuth";
import { buildPageMetadata } from "../../../lib/seo";
import type { ChangelogItem } from "../../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin/changelog",
    title: "Changelog | Admin",
    description: "Private admin changelog manager.",
    noIndex: true,
  });
}

export default async function AdminChangelogPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(
    safeLang,
    `/${safeLang}/admin/changelog`
  );

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("changelog_entries")
    .select("*")
    .order("released_at", { ascending: false });

  return <AdminChangelog initialChangelog={(data ?? []) as ChangelogItem[]} />;
}
