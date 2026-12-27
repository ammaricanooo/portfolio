"use client";

import Header from "./Header";
import TransitionLink from "./TransitionLink";
import CopyMarkdownButton from "./CopyMarkdownButton";
import Arrow from "./Arrow";
import PageReveal from "./PageReveal";
import SplitText from "./SplitText";
import { SOCIALS, type CertificateItem } from "../lib/data";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import type { ExperienceItem, Project, SiteProfileSetting } from "../lib/types";

interface CvClientProps {
  profile: SiteProfileSetting;
  experiences: ExperienceItem[];
  projects: Project[];
  certificates: CertificateItem[];
}

export default function CvClient({
  profile,
  experiences,
  projects,
  certificates,
}: CvClientProps) {
  const lang = useCurrentLang();
  const dict = getDictionary(lang);

  const selectedProjects = projects.slice(0, 6);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white print:bg-white print:text-black">
      <div className="print:hidden">
        <Header activePage="cv" />
      </div>

      <main className="mx-auto max-w-4xl px-6 pt-28 pb-20 print:max-w-none print:p-0">
        <PageReveal>
        {/* Screen-only toolbar */}
        <div data-reveal="fade" className="print:hidden mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <TransitionLink
            href={`/${lang}/about`}
            className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
          >
            <Arrow size="xs" direction="left" />
            <span>{dict.cv.backToAbout}</span>
          </TransitionLink>

          <div className="flex flex-wrap items-center gap-3">
            <CopyMarkdownButton
              markdownUrl={`/api/markdown?path=cv&lang=${lang}`}
              label={lang === "id" ? "Salin .md" : "Copy .md"}
              copiedLabel={lang === "id" ? "Tersalin" : "Copied"}
            />
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest hover:opacity-80 transition-opacity cursor-pointer"
            >
              <span>{dict.cv.printBtn}</span>
            </button>
          </div>
        </div>

        {/* Printable A4 Resume Sheet */}
        <article data-reveal="up" className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-8 md:p-12 print:border-0 print:bg-white print:p-6 print:text-black">
          <header className="border-b border-zinc-300 dark:border-zinc-700 print:border-black pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 print:text-zinc-600 mb-2">
                {dict.cv.label} · {profile.location}
              </p>
              <SplitText
                as="h1"
                text={profile.name}
                className="font-serif text-4xl md:text-5xl uppercase tracking-tight leading-none"
              />
              <p className="mt-2 font-mono text-xs uppercase tracking-widest text-zinc-600 dark:text-zinc-400 print:text-zinc-700">
                {lang === "id" ? profile.role_id : profile.role_en}
              </p>
            </div>
            <div className="space-y-1 font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 print:text-zinc-700 md:text-right">
              <p>{profile.email}</p>
              <p>github.com/{profile.github_username}</p>
              <p>ammaricano.id</p>
            </div>
          </header>

          {/* Profile Summary */}
          <section className="py-6 border-b border-zinc-200 dark:border-zinc-800 print:border-zinc-300">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 print:text-zinc-600 mb-3">
              /01 {dict.cv.summaryHeading}
            </h2>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 print:text-zinc-800">
              {dict.home.aboutText}
            </p>
          </section>

          {/* Experience & Leadership */}
          <section className="py-6 border-b border-zinc-200 dark:border-zinc-800 print:border-zinc-300">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 print:text-zinc-600 mb-4">
              /02 {dict.cv.experienceHeading}
            </h2>
            <div className="space-y-5">
              {experiences.map((exp) => (
                <div key={exp.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500 print:text-zinc-600 pt-0.5">
                    <p className="tabular-nums">{exp.period}</p>
                    {exp.location && <p className="mt-0.5">{exp.location}</p>}
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-serif text-lg uppercase leading-snug">
                      {lang === "id" ? exp.role_id : exp.role_en}
                    </h3>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 print:text-zinc-700">
                      {exp.organization}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 print:text-zinc-800">
                      {lang === "id" ? exp.summary_id : exp.summary_en}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Selected Projects */}
          <section className="py-6 border-b border-zinc-200 dark:border-zinc-800 print:border-zinc-300">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 print:text-zinc-600 mb-4">
              /03 {dict.cv.projectsHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedProjects.map((p) => (
                <div key={p.id} className="border-l border-zinc-300 dark:border-zinc-700 print:border-zinc-400 pl-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-base uppercase">{p.title}</h3>
                    <span className="font-mono text-[11px] text-zinc-500 print:text-zinc-600 tabular-nums">
                      {p.year}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 print:text-zinc-600">
                    {p.tech}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 print:text-zinc-800">
                    {lang === "id" ? p.desc_id || p.desc : p.desc_en || p.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Technical Stack */}
          <section className="py-6 border-b border-zinc-200 dark:border-zinc-800 print:border-zinc-300">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 print:text-zinc-600 mb-4">
              /04 {dict.cv.skillsHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {dict.about.techCategories.map((cat) => (
                <div key={cat.label}>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                    {cat.label}:{" "}
                  </span>
                  <span className="text-zinc-600 dark:text-zinc-400 print:text-zinc-800">
                    {cat.items.join(", ")}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Certificates */}
          <section className="pt-6">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 print:text-zinc-600 mb-4">
              /05 {dict.cv.certificatesHeading}
            </h2>
            <ul className="space-y-2">
              {certificates.map((cert, idx) => (
                <li
                  key={`${cert.file}-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs"
                >
                  <span>
                    <strong className="font-medium">
                      {lang === "id" ? cert.title_id || cert.title : cert.title_en || cert.title}
                    </strong>{" "}
                    <span className="text-zinc-500 print:text-zinc-600">— {cert.issuer}</span>
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 print:text-zinc-600 shrink-0 tabular-nums">
                    {cert.year}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <footer className="mt-8 pt-4 border-t border-zinc-200 dark:border-zinc-800 print:border-zinc-300 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 print:text-zinc-600">
            <span>{dict.footer.rights}</span>
            <span>{SOCIALS.map((s) => s.label).join(" · ")}</span>
          </footer>
        </article>
        </PageReveal>
      </main>
    </div>
  );
}
