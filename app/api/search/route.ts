import { NextResponse } from "next/server";
import { getBlogPosts, getProjects } from "../../lib/portfolioData";

export const dynamic = "force-dynamic";

export async function GET() {
  const [projects, posts] = await Promise.all([getProjects(), getBlogPosts()]);

  return NextResponse.json(
    {
      projects: projects.map((p) => ({
        slug: p.slug ?? "",
        title: p.title,
        tech: p.tech,
        year: p.year,
        desc_en: p.desc_en ?? p.desc,
        desc_id: p.desc_id ?? p.desc,
      })),
      posts: posts.map((post) => ({
        slug: post.slug,
        title_en: post.title_en,
        title_id: post.title_id,
        category: post.category,
        published_at: post.published_at.slice(0, 10),
      })),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60",
      },
    }
  );
}
