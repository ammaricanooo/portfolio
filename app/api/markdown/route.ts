import {
  getAwards,
  getBlogPostBySlug,
  getCertificates,
  getEducation,
  getExperiences,
  getProfileSetting,
  getProjectBySlug,
  getProjects,
} from "../../lib/portfolioData";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawPath = (searchParams.get("path") || "about").replace(/^\/+|\/+$/g, "");
  const isId = searchParams.get("lang") === "id";

  const respond = (md: string) =>
    new Response(md, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });

  if (rawPath.startsWith("work/")) {
    const slug = rawPath.slice("work/".length);
    const project = await getProjectBySlug(slug);
    if (!project) return new Response("Not found", { status: 404 });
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
    if (!post) return new Response("Not found", { status: 404 });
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

  return new Response("Not found", { status: 404 });
}
