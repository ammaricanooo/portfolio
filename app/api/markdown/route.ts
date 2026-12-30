import {
  getAwards,
  getBlogPostBySlug,
  getBlogPosts,
  getCertificates,
  getEducation,
  getExperiences,
  getProfileSetting,
  getProjectBySlug,
  getProjects,
} from "../../lib/portfolioData";
import { SITE_URL } from "../../lib/seo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawPath = (searchParams.get("path") || "about").replace(/^\/+|\/+$/g, "");
  const lang = searchParams.get("lang") === "id" ? "id" : "en";
  const isId = lang === "id";
  const negotiated = searchParams.get("negotiated") === "1";

  const canonicalPath =
    rawPath === "home" || rawPath === ""
      ? `/${lang}`
      : `/${lang}/${rawPath}`;

  const respond = (md: string, status = 200) =>
    new Response(md, {
      status,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": status === 200 && !negotiated ? "public, max-age=300" : "no-store",
        Vary: "Accept",
        "X-Robots-Tag": "noindex",
        ...(status === 200 ? { Link: `<${SITE_URL}${canonicalPath}>; rel="canonical"` } : {}),
      },
    });

  if (rawPath === "home" || rawPath === "") {
    const profile = await getProfileSetting();
    return respond(
      [
        `# ${profile.name}`,
        "",
        isId ? profile.role_id : profile.role_en,
        "",
        `${profile.location} · ${profile.email} · https://github.com/${profile.github_username}`,
        "",
        "## Pages",
        `- [About](${SITE_URL}/${lang}/about)`,
        `- [Work](${SITE_URL}/${lang}/work)`,
        `- [Blog](${SITE_URL}/${lang}/blog)`,
        `- [CV](${SITE_URL}/${lang}/cv)`,
        `- [llms.txt](${SITE_URL}/llms.txt)`,
      ].join("\n")
    );
  }

  if (rawPath === "work") {
    const projects = await getProjects();
    return respond(
      [
        `# ${isId ? "Karya & Proyek" : "Selected Work"}`,
        "",
        ...projects.map((p) => {
          const desc = isId ? p.desc_id || p.desc : p.desc_en || p.desc;
          const link = p.slug ? `${SITE_URL}/${lang}/work/${p.slug}` : p.url;
          return `- **${p.title}** (${p.year}) · ${p.tech}\n  ${desc}${link && link !== "#" ? `\n  ${link}` : ""}`;
        }),
      ].join("\n")
    );
  }

  if (rawPath === "blog") {
    const posts = await getBlogPosts();
    return respond(
      [
        `# ${isId ? "Tulisan & Catatan" : "Writing & Notes"}`,
        "",
        ...posts.map((post) => {
          const title = isId ? post.title_id : post.title_en;
          const excerpt = isId ? post.excerpt_id : post.excerpt_en;
          return `- **${title}** (${post.published_at.slice(0, 10)} · ${post.category} · ${post.reading_time})\n  ${excerpt}\n  ${SITE_URL}/${lang}/blog/${post.slug}`;
        }),
      ].join("\n")
    );
  }

  if (rawPath.startsWith("work/")) {
    const slug = rawPath.slice("work/".length);
    const project = await getProjectBySlug(slug);
    if (!project) return respond("# Not found\n\nProject not found.", 404);
    const desc = isId ? project.desc_id || project.desc : project.desc_en || project.desc;
    const detail = isId ? project.detail_id?.trim() : project.detail_en?.trim();
    return respond(
      [
        `# ${project.title}`,
        "",
        `- **Year**: ${project.year}`,
        `- **Stack**: ${project.tech}`,
        `- **Status**: ${project.status || "live"}`,
        `- **URL**: ${project.url && project.url !== "#" ? project.url : "Archive"}`,
        ...(project.repoUrl ? [`- **Repository**: ${project.repoUrl}`] : []),
        "",
        "## Overview",
        "",
        desc,
        ...(detail ? ["", detail] : []),
      ].join("\n")
    );
  }

  if (rawPath.startsWith("blog/")) {
    const slug = rawPath.slice("blog/".length);
    const post = await getBlogPostBySlug(slug);
    if (!post) return respond("# Not found\n\nArticle not found.", 404);
    return respond(
      [
        `# ${isId ? post.title_id : post.title_en}`,
        "",
        `- **Date**: ${post.published_at.slice(0, 10)}`,
        `- **Category**: ${post.category}`,
        `- **Reading time**: ${post.reading_time}`,
        ...(post.tags.length > 0 ? [`- **Tags**: ${post.tags.join(", ")}`] : []),
        "",
        isId ? post.content_id : post.content_en,
      ].join("\n")
    );
  }

  if (rawPath === "cv" || rawPath === "about") {
    const [profile, experiences, education, awards, projects, certificates] = await Promise.all([
      getProfileSetting(),
      getExperiences(),
      getEducation(),
      getAwards(),
      getProjects(),
      getCertificates(),
    ]);

    return respond(
      [
        `# ${profile.name} | ${isId ? profile.role_id : profile.role_en}`,
        "",
        `${profile.location} · ${profile.email} · https://github.com/${profile.github_username}`,
        "",
        "## Experience & Leadership",
        ...experiences.flatMap((e) => [
          `### ${isId ? e.role_id : e.role_en} · ${e.organization} (${e.period})`,
          isId ? e.summary_id : e.summary_en,
          "",
        ]),
        "## Education",
        ...education.flatMap((e) => [
          `- **${e.school}** (${e.period}): ${isId ? e.degree_id : e.degree_en}`,
        ]),
        "",
        "## Awards",
        ...awards.map((a) => `- **${isId ? a.title_id : a.title_en}** · ${a.issuer} (${a.year})`),
        "",
        "## Projects",
        ...projects.slice(0, 6).map((p) => `- **${p.title}** (${p.year}): ${p.tech}`),
        "",
        "## Certificates",
        ...certificates.map((c) => `- **${isId ? c.title_id || c.title : c.title_en || c.title}** · ${c.issuer} (${c.year})`),
      ].join("\n")
    );
  }

  return respond("# Not found\n\nSee /llms.txt for available pages.", 404);
}
