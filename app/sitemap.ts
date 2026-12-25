import type { MetadataRoute } from "next";
import { getBlogPosts, getProjects } from "./lib/portfolioData";
import { SITE_URL } from "./lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const locales = ["en", "id"] as const;

  const staticRoutes: Array<{
    path: string;
    priority: number;
    changeFrequency: "weekly" | "monthly";
  }> = [
    { path: "", priority: 1, changeFrequency: "weekly" },
    { path: "/about", priority: 0.9, changeFrequency: "monthly" },
    { path: "/work", priority: 0.9, changeFrequency: "weekly" },
    { path: "/blog", priority: 0.85, changeFrequency: "weekly" },
    { path: "/dashboard", priority: 0.7, changeFrequency: "weekly" },
    { path: "/cv", priority: 0.8, changeFrequency: "monthly" },
    { path: "/guestbook", priority: 0.6, changeFrequency: "weekly" },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" },
    { path: "/openhire", priority: 0.8, changeFrequency: "monthly" },
    { path: "/changelog", priority: 0.6, changeFrequency: "weekly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.3, changeFrequency: "monthly" },
  ];

  const [projects, posts] = await Promise.all([getProjects(), getBlogPosts()]);
  const entries: MetadataRoute.Sitemap = [];

  for (const r of staticRoutes) {
    const languages = {
      en: `${SITE_URL}/en${r.path}`,
      id: `${SITE_URL}/id${r.path}`,
      "x-default": `${SITE_URL}/en${r.path}`,
    };
    for (const lang of locales) {
      entries.push({
        url: `${SITE_URL}/${lang}${r.path}`,
        lastModified,
        changeFrequency: r.changeFrequency,
        priority: r.priority,
        alternates: { languages },
      });
    }
  }

  for (const p of projects) {
    if (!p.slug) continue;
    const languages = {
      en: `${SITE_URL}/en/work/${p.slug}`,
      id: `${SITE_URL}/id/work/${p.slug}`,
      "x-default": `${SITE_URL}/en/work/${p.slug}`,
    };
    for (const lang of locales) {
      entries.push({
        url: `${SITE_URL}/${lang}/work/${p.slug}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.75,
        alternates: { languages },
      });
    }
  }

  for (const post of posts) {
    const postDate = new Date(post.published_at);
    const languages = {
      en: `${SITE_URL}/en/blog/${post.slug}`,
      id: `${SITE_URL}/id/blog/${post.slug}`,
      "x-default": `${SITE_URL}/en/blog/${post.slug}`,
    };
    for (const lang of locales) {
      entries.push({
        url: `${SITE_URL}/${lang}/blog/${post.slug}`,
        lastModified: postDate,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: { languages },
      });
    }
  }

  return entries;
}
