import type { Metadata } from "next";
import AdminSettings from "../../../components/admin/AdminSettings";
import { requireAdminSession } from "../../../lib/adminAuth";
import { DEFAULT_PROFILE } from "../../../lib/portfolioData";
import { buildPageMetadata } from "../../../lib/seo";
import type { SiteProfileSetting } from "../../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin/settings",
    title: "Settings | Admin",
    description: "Private admin settings.",
    noIndex: true,
  });
}

export default async function AdminSettingsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(
    safeLang,
    `/${safeLang}/admin/settings`
  );

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "profile")
    .maybeSingle();

  const profileValue =
    data?.value && typeof data.value === "object" && !Array.isArray(data.value)
      ? { ...DEFAULT_PROFILE, ...(data.value as Partial<SiteProfileSetting>) }
      : DEFAULT_PROFILE;

  return <AdminSettings initialProfile={profileValue} />;
}
