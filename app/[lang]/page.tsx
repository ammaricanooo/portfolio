import type { Metadata } from "next";
import HomeClient from "../components/HomeClient";
import { getBlogPosts, getProfileSetting, getProjects } from "../lib/portfolioData";
import { SITE_NAME, buildPageMetadata } from "../lib/seo";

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
    path: "",
    title: isId ? "Ammar Abdul Malik — Software Engineer" : SITE_NAME,
    absoluteTitle: true,
    description: isId
      ? "Portofolio resmi Ammar Abdul Malik — Software Engineer berbasis di Bogor, Indonesia. Membangun aplikasi web full-stack, backend tangguh, dan sistem modern dengan Next.js, Laravel, dan TypeScript."
      : "Ammar Abdul Malik — Software Engineer based in Bogor, Indonesia. Building web systems, robust backends, and modern applications with Next.js, Laravel, and TypeScript.",
  });
}

export default async function HomePage() {
  const [projects, posts, profile] = await Promise.all([
    getProjects(),
    getBlogPosts(),
    getProfileSetting(),
  ]);

  const newestProject = [...projects].sort((a, b) => b.year.localeCompare(a.year))[0] ?? null;
  const latestPost = posts[0] ?? null;

  return (
    <HomeClient
      projects={projects}
      newestProject={newestProject}
      latestPost={latestPost}
      profile={profile}
    />
  );
}
