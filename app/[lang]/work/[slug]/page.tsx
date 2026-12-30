import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import TransitionLink from "../../../components/TransitionLink";
import CopyMarkdownButton from "../../../components/CopyMarkdownButton";
import MarkdownContent from "../../../components/MarkdownContent";
import ImageLightbox from "../../../components/ImageLightbox";
import Arrow from "../../../components/Arrow";
import PageReveal from "../../../components/PageReveal";
import ReadingProgress from "../../../components/ReadingProgress";
import SplitText from "../../../components/SplitText";
import ScrambleText from "../../../components/ScrambleText";
import {
  PRIMARY_CTA_CLASS,
  PRIMARY_CTA_TEXT_CLASS,
  PrimaryCtaSweep,
} from "../../../components/PrimaryCta";
import { StructuredData } from "../../../components/JsonLd";
import { resolveAssetUrl } from "../../../lib/assets";
import { getProjectBySlug, getProjects } from "../../../lib/portfolioData";
import { SITE_URL, buildPageMetadata } from "../../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const isId = lang === "id";
  const project = await getProjectBySlug(slug);
  if (!project) return {};

  const desc = isId ? project.desc_id || project.desc : project.desc_en || project.desc;
  const rawImage = resolveAssetUrl(project.img);
  const image = rawImage
    ? rawImage.startsWith("http")
      ? rawImage
      : `${SITE_URL}${rawImage}`
    : undefined;

  return buildPageMetadata({
    lang,
    path: `/work/${project.slug}`,
    title: project.title,
    description: desc,
    image,
    imageAlt: project.title,
    ogLabel: `Project · ${project.year}`,
    ogSubtitle: project.tech,
    tags: project.tech
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const isId = lang === "id";
  const projects = await getProjects();
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();

  const project = projects[idx];
  const prevProject = idx > 0 ? projects[idx - 1] : null;
  const nextProject = idx < projects.length - 1 ? projects[idx + 1] : null;
  const desc = isId ? project.desc_id || project.desc : project.desc_en || project.desc;
  const detail = (isId ? project.detail_id : project.detail_en)?.trim() || "";
  const techList = project.tech
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const hasExternalUrl = Boolean(project.url && project.url !== "#");
  const hasRepoUrl = Boolean(project.repoUrl && project.repoUrl !== project.url);
  const imgSrc = resolveAssetUrl(project.img) || null;

  const pageUrl = `${SITE_URL}/${lang}/work/${project.slug}`;
  const projectSchema = {
    "@context": "https://schema.org",
    "@type": project.repoUrl ? "SoftwareSourceCode" : "CreativeWork",
    name: project.title,
    description: desc,
    url: hasExternalUrl ? project.url : pageUrl,
    ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
    dateCreated: project.year,
    keywords: project.tech,
    author: { "@id": `${SITE_URL}/#person` },
    ...(imgSrc ? { image: imgSrc.startsWith("http") ? imgSrc : `${SITE_URL}${imgSrc}` } : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: isId ? "Beranda" : "Home", item: `${SITE_URL}/${lang}` },
      { "@type": "ListItem", position: 2, name: isId ? "Proyek" : "Work", item: `${SITE_URL}/${lang}/work` },
      { "@type": "ListItem", position: 3, name: project.title, item: pageUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-hidden">
      <ReadingProgress />
      <StructuredData data={projectSchema} />
      <StructuredData data={breadcrumbSchema} />
      <Header activePage="work" />

      <main className="mx-auto max-w-5xl px-6 pt-28 pb-20 md:px-16 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
        <PageReveal>
        <div data-reveal="fade" className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <TransitionLink
            href={`/${lang}/work`}
            className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
          >
            <Arrow size="xs" direction="left" />
            <ScrambleText text={isId ? "Kembali ke Proyek" : "Back to Projects"} />
          </TransitionLink>

          <CopyMarkdownButton
            markdownUrl={`/api/markdown?path=work/${project.slug}&lang=${lang}`}
            label={isId ? "Salin Markdown" : "Copy Markdown"}
            copiedLabel={isId ? "Tersalin .md" : "Copied .md"}
          />
        </div>

        <header data-reveal="up" className="space-y-6 pb-10 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            <span className="tabular-nums">/{project.id}</span>
            <span>·</span>
            <span className="tabular-nums">{project.year}</span>
            {project.status && (
              <>
                <span>·</span>
                <span className="border border-zinc-300 dark:border-zinc-700 px-2 py-0.5">
                  {project.status.replace("_", " ")}
                </span>
              </>
            )}
            {project.featured && (
              <span className="border border-black dark:border-white px-2 py-0.5 text-black dark:text-white">
                Featured
              </span>
            )}
          </div>

          <SplitText
            as="h1"
            text={project.title}
            className="font-serif text-[clamp(2.5rem,7vw,5.5rem)] uppercase leading-none tracking-tight"
          />

          <p data-reveal="blur" className="text-base md:text-lg leading-relaxed text-zinc-700 dark:text-zinc-300 max-w-3xl">
            {desc}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {hasExternalUrl && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${PRIMARY_CTA_CLASS} px-6 py-2.5 font-mono text-[11px] uppercase tracking-widest`}
              >
                <PrimaryCtaSweep />
                <span className={PRIMARY_CTA_TEXT_CLASS}>
                  <span>
                    {/github\.com/i.test(project.url)
                      ? isId
                        ? "Lihat Repository"
                        : "View Repository"
                      : isId
                        ? "Kunjungi Live Site"
                        : "Visit Live Site"}
                  </span>
                  <Arrow size="xs" direction="right" />
                </span>
              </a>
            )}
            {hasRepoUrl && project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest hover:border-black dark:hover:border-white transition-colors"
              >
                <span>{isId ? "Kode Sumber" : "Source Code"}</span>
                <Arrow size="xs" direction="right" />
              </a>
            )}
          </div>
        </header>

        {imgSrc && (
          <div data-reveal="scale" className="my-12">
            <ImageLightbox
              src={imgSrc}
              alt={project.title}
              expandLabel={isId ? "Perbesar" : "Expand"}
              closeLabel={isId ? "Tutup" : "Close"}
            />
          </div>
        )}

        <section data-reveal="up" className="py-10 grid grid-cols-1 md:grid-cols-12 gap-8 border-b border-zinc-200 dark:border-zinc-800">
          <div className="md:col-span-4 space-y-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                {isId ? "Tahun" : "Year"}
              </p>
              <p className="font-mono text-sm tabular-nums">{project.year}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-3">
                {isId ? "Teknologi" : "Tech Stack"}
              </p>
              <div className="flex flex-wrap gap-2">
                {techList.map((tech) => (
                  <span
                    key={tech}
                    className="border border-zinc-300 dark:border-zinc-700 px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-8 space-y-5">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {isId ? "Penjelasan Lengkap" : "Detailed Overview"}
            </h2>
            {detail ? (
              <MarkdownContent content={detail} />
            ) : (
              <p className="text-sm md:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {desc}
              </p>
            )}
          </div>
        </section>

        {/* Prev / Next Project Navigation */}
        <nav
          data-reveal-group
          aria-label="Project pagination"
          className="pt-10 grid grid-cols-1 sm:grid-cols-2 gap-6"
        >
          {prevProject ? (
            <TransitionLink
              href={`/${lang}/work/${prevProject.slug}`}
              className="group border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-5 hover:border-black dark:hover:border-white transition-colors"
            >
              <div className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <Arrow size="xs" direction="left" />
                <span>{isId ? "Sebelumnya" : "Previous"}</span>
              </div>
              <p className="mt-2 font-serif text-xl uppercase">{prevProject.title}</p>
            </TransitionLink>
          ) : (
            <div />
          )}

          {nextProject ? (
            <TransitionLink
              href={`/${lang}/work/${nextProject.slug}`}
              className="group border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-5 text-right hover:border-black dark:hover:border-white transition-colors"
            >
              <div className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 flex items-center justify-end gap-2">
                <span>{isId ? "Berikutnya" : "Next"}</span>
                <Arrow size="xs" direction="right" />
              </div>
              <p className="mt-2 font-serif text-xl uppercase">{nextProject.title}</p>
            </TransitionLink>
          ) : (
            <div />
          )}
        </nav>
        </PageReveal>
      </main>

      <Footer />
    </div>
  );
}
