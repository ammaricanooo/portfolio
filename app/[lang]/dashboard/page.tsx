import type { Metadata } from "next";
import DashboardClient from "../../components/DashboardClient";
import { getProfileSetting } from "../../lib/portfolioData";
import { buildPageMetadata } from "../../lib/seo";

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
      ? "Statistik GitHub real-time, heatmap kontribusi 52 minggu, bahasa pemrograman utama, dan repositori terbaru Ammar Abdul Malik."
      : "Live GitHub statistics, 52-week contribution heatmap, top languages, and recent repositories for Ammar Abdul Malik.",
    ogLabel: "Dashboard",
    ogSubtitle: isId
      ? "Statistik & Aktivitas GitHub"
      : "GitHub Activity & Metrics",
  });
}

export default async function DashboardPage() {
  const profile = await getProfileSetting();

  return <DashboardClient githubUsername={profile.github_username} />;
}
