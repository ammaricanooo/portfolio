import type { Metadata } from "next";
import AdminExperiences from "../../../components/admin/AdminExperiences";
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
    path: "/admin/experiences",
    title: "Timeline | Admin",
    description: "Private admin timeline manager.",
    noIndex: true,
  });
}

export default async function AdminExperiencesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(
    safeLang,
    `/${safeLang}/admin/experiences`
  );

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("experiences")
    .select("*")
    .order("display_order", { ascending: true });

  return <AdminExperiences initialExperiences={data ?? []} />;
}
