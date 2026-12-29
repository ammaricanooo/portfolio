import type { Metadata } from "next";
import AdminGuestbook from "../../../components/admin/AdminGuestbook";
import { requireAdminSession } from "../../../lib/adminAuth";
import { buildPageMetadata } from "../../../lib/seo";
import type { GuestbookEntry } from "../../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin/guestbook",
    title: "Guestbook | Admin",
    description: "Private admin guestbook moderation.",
    noIndex: true,
  });
}

export default async function AdminGuestbookPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const safeLang = lang === "id" ? "id" : "en";
  const { verified, supabase } = await requireAdminSession(
    safeLang,
    `/${safeLang}/admin/guestbook`
  );

  if (!verified.isAdmin || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("guestbook_entries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  return <AdminGuestbook initialGuestbook={(data ?? []) as GuestbookEntry[]} />;
}
