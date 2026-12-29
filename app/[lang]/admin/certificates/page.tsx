import type { Metadata } from "next";
import AdminCertificates from "../../../components/admin/AdminCertificates";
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
    path: "/admin/certificates",
    title: "Certificates | Admin",
    description: "Private admin certificates manager.",
    noIndex: true,
  });
}

export default async function AdminCertificatesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(
    safeLang,
    `/${safeLang}/admin/certificates`
  );

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("certificates")
    .select("*")
    .order("display_order", { ascending: true });

  return <AdminCertificates initialCertificates={data ?? []} />;
}
