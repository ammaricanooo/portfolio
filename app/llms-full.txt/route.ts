import {
  getAwards,
  getBlogPosts,
  getCertificates,
  getChangelog,
  getEducation,
  getExperiences,
  getProfileSetting,
  getProjects,
} from "../lib/portfolioData";

export const dynamic = "force-dynamic";

export async function GET() {
  const [profile, projects, experiences, education, awards, certificates, posts, changelog] =
    await Promise.all([
      getProfileSetting(),
      getProjects(),
      getExperiences(),
      getEducation(),
      getAwards(),
      getCertificates(),
      getBlogPosts(),
      getChangelog(),
    ]);

  const lines: string[] = [
    `# ${profile.name} (${profile.handle}) — Full Context`,
    "",
    `> ${profile.role_en} rooted in ${profile.location}. Email: ${profile.email}`,
    "",
    `## Links`,
    `- Website: https://ammaricano.id`,
    `- GitHub: https://github.com/${profile.github_username}`,
    `- Medium: https://medium.com/@ammaricano`,
    `- Saweria: https://saweria.co/ammaricano`,
    `- Public API: ${profile.api_url}`,
    `- RSS Feed: https://ammaricano.id/feed.xml`,
    `- Privacy Policy: https://ammaricano.id/en/privacy`,
    `- Terms of Use: https://ammaricano.id/en/terms`,
    "",
    `## Projects (${projects.length})`,
    ...projects.flatMap((p) => [
      `### ${p.title} (${p.year})`,
      `- Stack: ${p.tech}`,
      `- Status: ${p.status || "live"}`,
      `- URL: ${p.url && p.url !== "#" ? p.url : "Archive"}`,
      `- Detail: https://ammaricano.id/en/work/${p.slug}`,
      "",
      p.desc_en || p.desc,
      "",
    ]),
    `## Experience & Leadership`,
    ...experiences.flatMap((e) => [
      `### ${e.role_en} — ${e.organization} (${e.period})`,
      `${e.location} · ${e.kind}`,
      "",
      e.summary_en,
      "",
    ]),
    `## Education`,
    ...education.flatMap((edu) => [
      `### ${edu.school} (${edu.period})`,
      `${edu.degree_en} · ${edu.location}`,
      "",
      edu.notes_en,
      "",
    ]),
    `## Awards & Honors`,
    ...awards.flatMap((aw) => [
      `- **${aw.title_en}** — ${aw.issuer} (${aw.year}, ${aw.level}): ${aw.summary_en}`,
    ]),
    "",
    `## Certificates (${certificates.length})`,
    ...certificates.map((c) => `- **${c.title_en || c.title}** — ${c.issuer} (${c.year})`),
    "",
    `## Writing / Blog (${posts.length})`,
    ...posts.flatMap((post) => [
      `### ${post.title_en}`,
      `- Date: ${post.published_at.slice(0, 10)} · Category: ${post.category} · ${post.reading_time}`,
      `- URL: https://ammaricano.id/en/blog/${post.slug}`,
      "",
      post.content_en,
      "",
    ]),
    `## Changelog`,
    ...changelog.flatMap((entry) => [
      `### ${entry.version} — ${entry.title_en} (${entry.released_at})`,
      ...entry.changes_en.map((c) => `- ${c}`),
      "",
    ]),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
