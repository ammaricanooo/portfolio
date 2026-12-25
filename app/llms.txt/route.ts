import { getBlogPosts, getCertificates, getExperiences, getProfileSetting, getProjects } from "../lib/portfolioData";

export const dynamic = "force-dynamic";

export async function GET() {
  const [profile, projects, experiences, certificates, posts] = await Promise.all([
    getProfileSetting(),
    getProjects(),
    getExperiences(),
    getCertificates(),
    getBlogPosts(),
  ]);

  const lines: string[] = [
    `# ${profile.name} (${profile.handle})`,
    "",
    `> ${profile.role_en} based in ${profile.location}.`,
    "",
    `- Website: https://ammaricano.my.id`,
    `- Email: ${profile.email}`,
    `- GitHub: https://github.com/${profile.github_username}`,
    `- Medium: https://medium.com/@ammaricano`,
    `- Saweria: https://saweria.co/ammaricano`,
    `- Public API: ${profile.api_url}`,
    "",
    "## Main Pages",
    "- /en — Home",
    "- /en/about — About, experience, education, skills, awards, certificates",
    "- /en/work — Projects index with search, sort, filters, list/grid views",
    "- /en/blog — Writing and engineering notes",
    "- /en/dashboard — Live GitHub stats and portfolio inventory",
    "- /en/guestbook — OAuth guestbook with threaded replies",
    "- /en/cv — Printable CV generated from live database",
    "- /en/openhire — Hiring availability and preferred roles",
    "- /en/contact — Anti-spam protected contact form",
    "- /en/changelog — Patch notes",
    "",
    `## Projects (${projects.length})`,
    ...projects.map((p) => `- ${p.title} (${p.year}) — ${p.tech}${p.url && p.url !== "#" ? ` — ${p.url}` : ""}`),
    "",
    `## Experience & Leadership (${experiences.length})`,
    ...experiences.map((e) => `- ${e.role_en} at ${e.organization} (${e.period})`),
    "",
    `## Certificates (${certificates.length})`,
    ...certificates.map((c) => `- ${c.title_en || c.title} — ${c.issuer} (${c.year})`),
    "",
    `## Recent Posts (${posts.length})`,
    ...posts.map((p) => `- ${p.title_en} — https://ammaricano.my.id/en/blog/${p.slug}`),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
