import type { Metadata } from "next";
import BlogClient from "../../components/BlogClient";
import { getBlogPosts } from "../../lib/portfolioData";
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
    path: "/blog",
    title: isId ? "Tulisan & Catatan" : "Writing & Notes",
    description: isId
      ? "Artikel teknis, arsitektur web, IoT, dan catatan pengembangan perangkat lunak oleh Ammar Abdul Malik."
      : "Technical notes, web architecture, IoT experiments, and software engineering reflections by Ammar Abdul Malik.",
    ogLabel: "Blog",
    ogSubtitle: isId
      ? "Catatan Teknis, Arsitektur Web & IoT"
      : "Engineering Notes, Web Architecture & IoT",
  });
}

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return <BlogClient posts={posts} />;
}
