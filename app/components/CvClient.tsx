"use client";

import Header from "./Header";
import TransitionLink from "./TransitionLink";
import CopyMarkdownButton from "./CopyMarkdownButton";
import Arrow from "./Arrow";
import PageReveal from "./PageReveal";
import SplitText from "./SplitText";
import {
  PRIMARY_CTA_CLASS,
  PRIMARY_CTA_TEXT_CLASS,
  PrimaryCtaSweep,
} from "./PrimaryCta";
import { SOCIALS, type CertificateItem } from "../lib/data";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import type {
  AwardItem,
  EducationItem,
  ExperienceItem,
  Project,
  SiteProfileSetting,
} from "../lib/types";

interface CvClientProps {
  profile: SiteProfileSetting;
  experiences: ExperienceItem[];
  education: EducationItem[];
  projects: Project[];
  awards: AwardItem[];
  certificates: CertificateItem[];
}

export default function CvClient({
  profile,
  experiences,
  education,
  projects,
  awards,
  certificates,
}: CvClientProps) {
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  const isId = lang === "id";

  const selectedProjects = projects.slice(0, 6);
  const pdfOpenUrl = `/api/cv/pdf?lang=${lang}`;
  const pdfDownloadUrl = `/api/cv/pdf?lang=${lang}&download=1`;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white">
      <Header activePage="cv" />

      <main className="mx-auto max-w-4xl px-6 pt-28 pb-20 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
        <PageReveal>
        {/* Toolbar: native ATS PDF download/open + Markdown export */}
        <div data-reveal="fade" className="mb-8 flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
          <TransitionLink
            href={`/${lang}/about`}
            className="group inline-flex w-fit items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
          >
            <Arrow size="xs" direction="left" />
            <span>{dict.cv.backToAbout}</span>
          </TransitionLink>

          <div className="flex flex-wrap items-center justify-end gap-3 sm:ml-auto">
            <CopyMarkdownButton
              markdownUrl={`/api/markdown?path=cv&lang=${lang}`}
              label={isId ? "Salin .md" : "Copy .md"}
              copiedLabel={isId ? "Tersalin" : "Copied"}
            />
            <a
              href={pdfOpenUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-zinc-700 dark:text-zinc-300 hover:border-black hover:text-black dark:hover:border-white dark:hover:text-white transition-colors"
            >
              <span>{isId ? "Buka PDF" : "Open PDF"}</span>
            </a>
            <a
              href={pdfDownloadUrl}
              download={`CV-Ammar-Abdul-Malik-${lang.toUpperCase()}.pdf`}
              className={`${PRIMARY_CTA_CLASS} px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest`}
            >
              <PrimaryCtaSweep />
              <span className={PRIMARY_CTA_TEXT_CLASS}>
                {isId ? "Unduh PDF ATS" : "Download ATS PDF"}
              </span>
            </a>
          </div>
        </div>

        {/* On-page ATS Resume Preview Sheet (mirrors /api/cv/pdf) */}
        <article data-reveal="up" className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-8 md:p-12">
          <header className="border-b border-zinc-300 dark:border-zinc-700 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                {dict.cv.label} · {profile.location}
              </p>
              <SplitText
                as="h1"
                text={profile.name}
                className="font-serif text-4xl md:text-5xl uppercase tracking-tight leading-none"
              />
              <p className="mt-2 font-mono text-xs uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
                {isId ? profile.role_id : profile.role_en}
              </p>
            </div>
            <div className="space-y-1 font-mono text-[11px] tracking-wider text-zinc-600 dark:text-zinc-400 md:text-right">
              <p>{profile.email}</p>
              <p>ammaricano.id</p>
              <p>github.com/{profile.github_username}</p>
              <p>linkedin.com/in/ammaricano</p>
            </div>
          </header>

          {/* 01 Profile Summary */}
          <section className="py-6 border-b border-zinc-200 dark:border-zinc-800">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-3">
              /01 {dict.cv.summaryHeading}
            </h2>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {dict.home.aboutText}
            </p>
          </section>

          {/* 02 Experience & Leadership */}
          <section className="py-6 border-b border-zinc-200 dark:border-zinc-800">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-4">
              /02 {dict.cv.experienceHeading}
            </h2>
            <div className="space-y-5">
              {experiences.map((exp) => (
                <div key={exp.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 pt-0.5">
                    <p className="tabular-nums">{exp.period}</p>
                    {exp.location && <p className="mt-0.5">{exp.location}</p>}
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-serif text-lg uppercase leading-snug">
                      {isId ? exp.role_id : exp.role_en}
                    </h3>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {exp.organization}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {isId ? exp.summary_id : exp.summary_en}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 03 Education */}
          {education.length > 0 && (
            <section className="py-6 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-4">
                /03 {isId ? "Pendidikan" : "Education"}
              </h2>
              <div className="space-y-4">
                {education.map((edu) => (
                  <div key={edu.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 pt-0.5">
                      <p className="tabular-nums">{edu.period}</p>
                      {edu.location && <p className="mt-0.5">{edu.location}</p>}
                    </div>
                    <div className="sm:col-span-9">
                      <h3 className="font-serif text-lg uppercase leading-snug">
                        {edu.school}
                      </h3>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {isId ? edu.degree_id : edu.degree_en}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {isId ? edu.notes_id : edu.notes_en}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 04 Technical Stack */}
          <section className="py-6 border-b border-zinc-200 dark:border-zinc-800">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-4">
              /04 {dict.cv.skillsHeading}
            </h2>
            <div className="space-y-2 text-xs">
              {dict.about.techCategories.map((cat) => (
                <div key={cat.label}>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                    {cat.label}:{" "}
                  </span>
                  <span className="text-zinc-600 dark:text-zinc-400">
                    {cat.items.join(", ")}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 05 Selected Projects */}
          <section className="py-6 border-b border-zinc-200 dark:border-zinc-800">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-4">
              /05 {dict.cv.projectsHeading}
            </h2>
            <div className="space-y-4">
              {selectedProjects.map((p) => (
                <div key={p.id} className="border-l border-zinc-300 dark:border-zinc-700 pl-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-base uppercase">{p.title}</h3>
                    <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {p.year}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {p.tech}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {isId ? p.desc_id || p.desc : p.desc_en || p.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 06 Honors & Awards */}
          {awards.length > 0 && (
            <section className="py-6 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-4">
                /06 {isId ? "Penghargaan & Pencapaian" : "Honors & Awards"}
              </h2>
              <ul className="space-y-3">
                {awards.map((aw) => (
                  <li key={aw.id} className="text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <span className="font-medium">
                        {isId ? aw.title_id : aw.title_en}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0 tabular-nums">
                        {aw.year}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      {aw.issuer} · {aw.level}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 07 Certificates */}
          <section className="pt-6">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-4">
              /07 {dict.cv.certificatesHeading}
            </h2>
            <ul className="space-y-2">
              {certificates.map((cert, idx) => (
                <li
                  key={`${cert.file}-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs"
                >
                  <span>
                    <strong className="font-medium">
                      {isId ? cert.title_id || cert.title : cert.title_en || cert.title}
                    </strong>{" "}
                    <span className="text-zinc-500 dark:text-zinc-400">· {cert.issuer}</span>
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0 tabular-nums">
                    {cert.year}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <footer className="mt-8 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            <span>{dict.footer.rights}</span>
            <span>{SOCIALS.map((s) => s.label).join(" · ")}</span>
          </footer>
        </article>
        </PageReveal>
      </main>
    </div>
  );
}
