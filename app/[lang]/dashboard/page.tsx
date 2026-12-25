import type { Metadata } from "next";
import DashboardClient from "../../components/DashboardClient";
import { getCertificates, getExperiences, getProfileSetting, getProjects } from "../../lib/portfolioData";
import { buildPageMetadata } from "../../lib/seo";
import { createClient, isSupabaseConfigured } from "../../lib/supabase/server";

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
    path: "/dashboard",
    title: isId ? "Statistik & GitHub" : "Dashboard",
    description: isId
      ? "Statistik GitHub real-time, heatmap kontribusi 52 minggu, bahasa pemrograman utama, dan ringkasan portofolio Ammar Abdul Malik."
      : "Live GitHub statistics, 52-week contribution heatmap, top languages, and portfolio inventory for Ammar Abdul Malik.",
    ogLabel: "Dashboard",
    ogSubtitle: isId
      ? "Statistik GitHub & Ringkasan Portofolio"
      : "GitHub Activity & Portfolio Inventory",
  });
}

export default async function DashboardPage() {
  const [projects, certificates, experiences, profile] = await Promise.all([
    getProjects(),
    getCertificates(),
    getExperiences(),
    getProfileSetting(),
  ]);

  let guestbookCount = 0;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { count } = await supabase
        .from("guestbook_entries")
        .select("id", { count: "exact", head: true })
        .eq("is_hidden", false);
      guestbookCount = count ?? 0;
    } catch {
      guestbookCount = 0;
    }
  }

  return (
    <DashboardClient
      dbCounts={{
        projects: projects.length,
        certificates: certificates.length,
        experiences: experiences.length,
        guestbook: guestbookCount,
      }}
      githubUsername={profile.github_username}
    />
  );
}
