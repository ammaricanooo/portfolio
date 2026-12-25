import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminClient from "../../components/AdminClient";
import { DEFAULT_PROFILE } from "../../lib/portfolioData";
import { buildPageMetadata } from "../../lib/seo";
import { createClient, getVerifiedClaims, isSupabaseConfigured } from "../../lib/supabase/server";
import type {
  AwardItem,
  BlogPostItem,
  ChangelogItem,
  ContactMessageItem,
  EducationItem,
  GuestbookEntry,
  SiteProfileSetting,
} from "../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/admin",
    title: "Admin",
    description: "Private admin area.",
    noIndex: true,
  });
}

export default async function AdminPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const verified = await getVerifiedClaims();

  if (!verified) {
    redirect(`/${lang}/signin?next=/${lang}/admin`);
  }

  if (!isSupabaseConfigured()) {
    return (
      <AdminClient
        userEmail={verified.email}
        isAdmin={false}
        initialProjects={[]}
        initialCertificates={[]}
        initialExperiences={[]}
        initialEducation={[]}
        initialAwards={[]}
        initialBlog={[]}
        initialChangelog={[]}
        initialMessages={[]}
        initialGuestbook={[]}
        initialProfile={DEFAULT_PROFILE}
      />
    );
  }

  const supabase = await createClient();
  const [
    projectsRes,
    certsRes,
    expsRes,
    eduRes,
    awardsRes,
    blogRes,
    changelogRes,
    messagesRes,
    gbRes,
    settingsRes,
  ] = await Promise.all([
    supabase.from("projects").select("*").order("display_order", { ascending: true }),
    supabase.from("certificates").select("*").order("display_order", { ascending: true }),
    supabase.from("experiences").select("*").order("display_order", { ascending: true }),
    supabase.from("education").select("*").order("display_order", { ascending: true }),
    supabase.from("awards").select("*").order("display_order", { ascending: true }),
    supabase.from("blog_posts").select("*").order("published_at", { ascending: false }),
    supabase.from("changelog_entries").select("*").order("released_at", { ascending: false }),
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("guestbook_entries").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("site_settings").select("value").eq("key", "profile").maybeSingle(),
  ]);

  const profileValue =
    settingsRes.data?.value &&
    typeof settingsRes.data.value === "object" &&
    !Array.isArray(settingsRes.data.value)
      ? { ...DEFAULT_PROFILE, ...(settingsRes.data.value as Partial<SiteProfileSetting>) }
      : DEFAULT_PROFILE;

  return (
    <AdminClient
      userEmail={verified.email}
      isAdmin={verified.isAdmin}
      initialProjects={projectsRes.data ?? []}
      initialCertificates={certsRes.data ?? []}
      initialExperiences={expsRes.data ?? []}
      initialEducation={(eduRes.data ?? []) as EducationItem[]}
      initialAwards={(awardsRes.data ?? []) as AwardItem[]}
      initialBlog={(blogRes.data ?? []) as BlogPostItem[]}
      initialChangelog={(changelogRes.data ?? []) as ChangelogItem[]}
      initialMessages={(messagesRes.data ?? []) as ContactMessageItem[]}
      initialGuestbook={(gbRes.data ?? []) as GuestbookEntry[]}
      initialProfile={profileValue}
    />
  );
}
