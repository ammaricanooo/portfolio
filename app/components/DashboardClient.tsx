"use client";

import { useEffect, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import TransitionLink from "./TransitionLink";
import Arrow from "./Arrow";
import PageReveal from "./PageReveal";
import CountUp from "./CountUp";
import SplitText from "./SplitText";
import ScrambleText from "./ScrambleText";
import { useClock } from "../lib/useClock";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import type { GitHubDashboardPayload } from "../api/github/route";

interface DashboardClientProps {
  dbCounts: {
    projects: number;
    certificates: number;
    experiences: number;
    guestbook: number;
  };
  githubUsername: string;
}

const HEATMAP_LEVEL_CLASSES: Record<number, string> = {
  0: "bg-zinc-200/80 dark:bg-zinc-900",
  1: "bg-zinc-400/70 dark:bg-zinc-700",
  2: "bg-zinc-600 dark:bg-zinc-500",
  3: "bg-zinc-800 dark:bg-zinc-300",
  4: "bg-black dark:bg-white",
};

export default function DashboardClient({
  dbCounts,
  githubUsername,
}: DashboardClientProps) {
  const time = useClock();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  const [gh, setGh] = useState<GitHubDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/github")
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((ghData) => {
        if (!active) return;
        setGh(ghData as GitHubDashboardPayload | null);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-hidden selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black">
      <Header activePage="dashboard" />

      <main className="w-full">
        <PageReveal>
        {/* Hero */}
        <section className="px-6 pt-[18vh] pb-12 md:px-16 md:pt-[26vh]">
          <p data-reveal="fade" className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-6">
            <ScrambleText text={dict.dashboard.label} playOnMount />
          </p>
          <SplitText
            as="h1"
            text={dict.dashboard.title}
            className="font-serif text-[clamp(2.75rem,8vw,7rem)] uppercase leading-none tracking-tight"
          />
          <p data-reveal="blur" className="mt-6 max-w-xl font-mono text-xs uppercase leading-relaxed text-zinc-500 dark:text-zinc-400">
            {dict.dashboard.sub}
          </p>
        </section>

        <div data-reveal="line" className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

        {/* Portfolio Database Inventory */}
        <section className="px-6 py-14 md:px-16 md:py-20">
          <div data-reveal="fade" className="mb-8 flex items-center justify-between gap-4">
            <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {dict.dashboard.portfolioSection}
            </h2>
            <TransitionLink
              href={`/${lang}/admin`}
              className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
            >
              <span>{dict.nav.admin}</span>
              <Arrow size="xs" direction="right" />
            </TransitionLink>
          </div>

          <div data-reveal-group className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: dict.home.metricsProjects, value: dbCounts.projects },
              { label: dict.dashboard.certificatesCount, value: dbCounts.certificates },
              { label: dict.dashboard.experiencesCount, value: dbCounts.experiences },
              { label: dict.dashboard.guestbookCount, value: dbCounts.guestbook },
            ].map((item) => (
              <div
                key={item.label}
                className="border border-zinc-200 dark:border-zinc-800 p-6 bg-zinc-50 dark:bg-black"
              >
                <p className="font-serif text-4xl md:text-5xl leading-none tabular-nums">
                  <CountUp value={item.value} pad={2} />
                </p>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Live GitHub Activity + Contribution Heatmap */}
        <div data-reveal="line" className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />
        <section className="px-6 py-16 md:px-16 md:py-24">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p data-reveal="fade" className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                <ScrambleText text={`@${gh?.username || githubUsername}`} playOnView />
              </p>
              <SplitText
                as="h2"
                text={dict.dashboard.githubSection}
                className="font-serif text-3xl md:text-5xl uppercase leading-none tracking-tight"
              />
            </div>
            <a
              href={gh?.profileUrl || `https://github.com/${githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest border border-zinc-300 dark:border-zinc-700 px-4 py-2 hover:border-black dark:hover:border-white transition-colors"
            >
              <span>{dict.dashboard.viewProfile}</span>
              <Arrow size="xs" direction="right" />
            </a>
          </div>

          {loading ? (
            <div className="space-y-6">
              <div data-reveal-group className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[0, 1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-28 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 animate-pulse"
                  />
                ))}
              </div>
              <div className="h-36 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 animate-pulse" />
            </div>
          ) : !gh?.available ? (
            <div className="border border-dashed border-zinc-300 dark:border-zinc-800 p-8 font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {dict.dashboard.unavailable}
            </div>
          ) : (
            <div className="space-y-12">
              <div data-reveal-group className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: dict.dashboard.publicRepos, value: gh.publicRepos },
                  { label: dict.dashboard.stars, value: gh.totalStars },
                  { label: dict.dashboard.followers, value: gh.followers },
                  { label: dict.dashboard.forks, value: gh.totalForks },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="border border-zinc-200 dark:border-zinc-800 p-6 bg-zinc-50 dark:bg-black"
                  >
                    <p className="font-serif text-4xl md:text-5xl leading-none tabular-nums">
                      <CountUp value={stat.value} locale />
                    </p>
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Monochrome Contribution Heatmap */}
              {gh.contributions.length > 0 && (
                <div className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    <span>
                      {lang === "id" ? "Kontribusi 12 Bulan Terakhir" : "Last 12 Months Contributions"}
                    </span>
                    <span className="tabular-nums font-semibold text-black dark:text-white">
                      <CountUp value={gh.totalContributions} locale /> {lang === "id" ? "kontribusi" : "contributions"}
                    </span>
                  </div>

                  <div className="overflow-x-auto no-scrollbar pb-1">
                    <div
                      className="grid grid-flow-col grid-rows-7 gap-1 w-max"
                      role="img"
                      aria-label={`${gh.totalContributions} GitHub contributions in the last year`}
                    >
                      {gh.contributions.map((day) => (
                        <div
                          key={day.date}
                          title={`${day.date}: ${day.count} contributions`}
                          className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${HEATMAP_LEVEL_CLASSES[day.level] ?? HEATMAP_LEVEL_CLASSES[0]}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 font-mono text-[9px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    <span>{lang === "id" ? "Kurang" : "Less"}</span>
                    {[0, 1, 2, 3, 4].map((lvl) => (
                      <span
                        key={lvl}
                        className={`inline-block h-2.5 w-2.5 ${HEATMAP_LEVEL_CLASSES[lvl]}`}
                        aria-hidden="true"
                      />
                    ))}
                    <span>{lang === "id" ? "Banyak" : "More"}</span>
                  </div>
                </div>
              )}

              {/* Languages Breakdown */}
              {gh.languages.length > 0 && (
                <div>
                  <h3 className="mb-5 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    {dict.dashboard.languages}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                    {gh.languages.map((langRow) => (
                      <div key={langRow.language} className="space-y-1.5">
                        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider">
                          <span>{langRow.language}</span>
                          <span className="text-zinc-500 dark:text-zinc-400 tabular-nums">
                            {langRow.percentage}% ({langRow.count})
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-zinc-200 dark:bg-zinc-800">
                          <div
                            className="h-full bg-black dark:bg-white transition-all duration-500"
                            style={{ width: `${Math.max(4, langRow.percentage)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Repositories */}
              {gh.recentRepos.length > 0 && (
                <div>
                  <h3 className="mb-5 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    {dict.dashboard.recentRepos}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {gh.recentRepos.map((repo) => (
                      <a
                        key={repo.name}
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col justify-between gap-4 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-5 transition-colors hover:border-black dark:hover:border-white"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                            <span>{repo.language || "Code"}</span>
                            <span className="tabular-nums">★ {repo.stars}</span>
                          </div>
                          <h4 className="mt-2 font-serif text-xl tracking-tight break-words">
                            {repo.name}
                          </h4>
                          {repo.description && (
                            <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-2">
                              {repo.description}
                            </p>
                          )}
                        </div>
                        <p className="pt-3 border-t border-zinc-100 dark:border-zinc-900 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                          {formatDate(repo.updatedAt)}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
        </PageReveal>

        <Footer time={time} />
      </main>
    </div>
  );
}
