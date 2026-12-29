import type { Metadata } from "next";
import AdminMessages from "../../../components/admin/AdminMessages";
import { requireAdminSession } from "../../../lib/adminAuth";
import { buildPageMetadata } from "../../../lib/seo";
import type { ContactMessageItem } from "../../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin/messages",
    title: "Inbox | Admin",
    description: "Private admin inbox.",
    noIndex: true,
  });
}

export default async function AdminMessagesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(
    safeLang,
    `/${safeLang}/admin/messages`
  );

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  return <AdminMessages initialMessages={(data ?? []) as ContactMessageItem[]} />;
}
