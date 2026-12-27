import type { Metadata } from "next";
import GuestbookClient from "../../components/GuestbookClient";
import { buildPageMetadata } from "../../lib/seo";
import { createClient, getVerifiedClaims, isSupabaseConfigured } from "../../lib/supabase/server";
import type { GuestbookEntry } from "../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isId = lang === "id";

  return buildPageMetadata({
    lang,
    path: "/guestbook",
    title: isId ? "Buku Tamu" : "Guestbook",
    description: isId
      ? "Tinggalkan pesan, kesan, atau sapaan singkat di buku tamu Ammar Abdul Malik."
      : "Leave a note, feedback, or quick hello in Ammar Abdul Malik's guestbook.",
    ogLabel: "Guestbook",
    ogSubtitle: isId ? "Buku Tamu · ammaricano.id" : "Visitor Notes · ammaricano.id",
  });
}

export default async function GuestbookPage() {
  let entries: GuestbookEntry[] = [];
  let likedIds: string[] = [];
  let currentUser: {
    id: string;
    name: string;
    handle: string | null;
    avatar: string | null;
    provider: string;
    isAdmin: boolean;
  } | null = null;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const verified = await getVerifiedClaims();

    if (verified) {
      const [{ data: userData }, { data: likesData }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("guestbook_likes").select("entry_id").eq("user_id", verified.id),
      ]);

      const user = userData.user;
      const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
      currentUser = {
        id: verified.id,
        name:
          (typeof meta.full_name === "string" && meta.full_name) ||
          (typeof meta.name === "string" && meta.name) ||
          (typeof meta.user_name === "string" && meta.user_name) ||
          verified.email?.split("@")[0] ||
          "Visitor",
        handle: typeof meta.user_name === "string" ? meta.user_name : null,
        avatar:
          (typeof meta.avatar_url === "string" && meta.avatar_url) ||
          (typeof meta.picture === "string" && meta.picture) ||
          null,
        provider: verified.appMetadata?.provider
          ? String(verified.appMetadata.provider)
          : "oauth",
        isAdmin: verified.isAdmin,
      };

      if (likesData) {
        likedIds = likesData.map((row) => row.entry_id);
      }
    }

    const { data } = await supabase
      .from("guestbook_entries")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(200);

    if (data) {
      entries = data as GuestbookEntry[];
    }
  }

  return (
    <GuestbookClient
      initialEntries={entries}
      initialLikedIds={likedIds}
      currentUser={currentUser}
    />
  );
}
