import type { Metadata } from "next";
import AdminAwards from "../../../components/admin/AdminAwards";
import { requireAdminSession } from "../../../lib/adminAuth";
import { buildPageMetadata } from "../../../lib/seo";
import type { AwardItem } from "../../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin/awards",
    title: "Awards | Admin",
    description: "Private admin awards manager.",
    noIndex: true,
  });
}

export default async function AdminAwardsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(
    safeLang,
    `/${safeLang}/admin/awards`
  );

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("awards")
    .select("*")
    .order("display_order", { ascending: true });

  return <AdminAwards initialAwards={(data ?? []) as AwardItem[]} />;
}
