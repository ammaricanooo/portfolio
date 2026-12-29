import type { Metadata } from "next";
import AdminEducation from "../../../components/admin/AdminEducation";
import { requireAdminSession } from "../../../lib/adminAuth";
import { buildPageMetadata } from "../../../lib/seo";
import type { EducationItem } from "../../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin/education",
    title: "Education | Admin",
    description: "Private admin education manager.",
    noIndex: true,
  });
}

export default async function AdminEducationPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(
    safeLang,
    `/${safeLang}/admin/education`
  );

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("education")
    .select("*")
    .order("display_order", { ascending: true });

  return <AdminEducation initialEducation={(data ?? []) as EducationItem[]} />;
}
