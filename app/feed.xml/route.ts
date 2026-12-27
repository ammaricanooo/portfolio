import { getBlogPosts, getProfileSetting } from "../lib/portfolioData";
import { SITE_NAME, SITE_URL } from "../lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const [profile, posts] = await Promise.all([getProfileSetting(), getBlogPosts()]);

  const latestDate =
    posts.length > 0
      ? new Date(
          posts.reduce((max, p) => (p.published_at > max ? p.published_at : max), posts[0].published_at)
        ).toUTCString()
      : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const link = `${SITE_URL}/en/blog/${post.slug}`;
      const pubDate = new Date(post.published_at).toUTCString();
      const categories = [post.category, ...post.tags]
        .filter(Boolean)
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join("\n");

      return `    <item>
      <title>${escapeXml(post.title_en)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(post.excerpt_en)}</description>
      <author>${escapeXml(`${profile.email} (${profile.name})`)}</author>
${categories}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)} — Blog</title>
    <link>${escapeXml(`${SITE_URL}/en/blog`)}</link>
    <description>${escapeXml(`Engineering notes, web architecture, IoT experiments, and reflections by ${profile.name}.`)}</description>
    <language>en-US</language>
    <lastBuildDate>${escapeXml(latestDate)}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
